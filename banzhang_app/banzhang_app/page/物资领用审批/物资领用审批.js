frappe.pages['物资领用审批'].on_page_load = function(wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: '📋 物资领用审批',
        single_column: true
    });
    page.add_inner_button('🔄 刷新', function() { load_pending(); });

    $('\
        <div class="banzhang-approval-container">\
            <div id="approval-table"></div>\
        </div>\
    ').appendTo(page.body);

    load_pending();

    function load_pending() {
        frappe.call({
            method: 'banzhang_app.api.get_pending_requisitions',
            callback: function(r) {
                if (r.message) render_table(r.message);
            }
        });
    }

    function render_table(data) {
        if (!data.length) {
            $('#approval-table').html('<div class="alert alert-success">🎉 暂无待审批的领用申请</div>');
            return;
        }
        var html = '<table class="table table-bordered table-hover">\
            <thead><tr><th>单号</th><th>物品</th><th>数量</th><th>用途</th><th>申请人</th><th>申请日期</th><th>操作</th></tr></thead><tbody>';
        data.forEach(function(row) {
            html += '<tr>\
                <td><a href="/app/material-requisition/' + row.name + '">' + row.name + '</a></td>\
                <td>' + (row.item_name || row.item_code) + '</td>\
                <td>' + row.qty + ' ' + (row.uom || '') + '</td>\
                <td>' + row.purpose + '</td>\
                <td>' + row.requested_by + '</td>\
                <td>' + frappe.format(row.request_date, {fieldtype: 'Date'}) + '</td>\
                <td style="white-space:nowrap">\
                    <button class="btn btn-success btn-sm btn-approve" data-name="' + row.name + '">✅ 批准</button> \
                    <button class="btn btn-danger btn-sm btn-reject" data-name="' + row.name + '">❌ 拒绝</button>\
                </td>\
            </tr>';
        });
        html += '</tbody></table>';
        $('#approval-table').html(html);
    }

    $(document).on('click', '.btn-approve', function() {
        var name = $(this).data('name');
        frappe.confirm('确定批准 <strong>' + name + '</strong> 吗？', function() {
            frappe.call({
                method: 'banzhang_app.api.approve_requisition',
                args: { name: name },
                callback: function(r) {
                    if (r.message && r.message.success) {
                        frappe.show_alert({ message: '✅ ' + r.message.message, indicator: 'green' });
                        load_pending();
                    }
                }
            });
        });
    });

    $(document).on('click', '.btn-reject', function() {
        var name = $(this).data('name');
        frappe.prompt({ fieldname: 'reason', label: '拒绝原因', fieldtype: 'Data', reqd: 1 }, function(values) {
            frappe.call({
                method: 'banzhang_app.api.reject_requisition',
                args: { name: name },
                callback: function(r) {
                    if (r.message && r.message.success) {
                        frappe.show_alert({ message: '❌ ' + r.message.message, indicator: 'red' });
                        load_pending();
                    }
                }
            });
        }, '拒绝申请 - ' + name, '确认拒绝');
    });
};
