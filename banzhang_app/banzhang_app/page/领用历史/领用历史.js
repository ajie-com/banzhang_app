frappe.pages['领用历史'].on_page_load = function(wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: '📋 领用历史记录',
        single_column: true
    });
    page.add_inner_button('🔄 刷新', function() { load_history(); });
    $('\
        <div class="banzhang-history-container">\
            <div class="banzhang-filter-box">\
                <select id="status-filter" class="form-control">\
                    <option value="">全部状态</option>\
                    <option value="草稿">草稿</option>\
                    <option value="待审批">待审批</option>\
                    <option value="已批准">已批准</option>\
                    <option value="已拒绝">已拒绝</option>\
                    <option value="已领用">已领用</option>\
                </select>\
            </div>\
            <div id="history-table"></div>\
        </div>\
    ').appendTo(page.body);

    load_history();

    function load_history() {
        frappe.call({
            method: 'banzhang_app.api.get_requisition_history',
            callback: function(r) {
                if (r.message) render_history(r.message);
            }
        });
    }

    function render_history(data) {
        if (!data.length) {
            $('#history-table').html('<div class="alert alert-info">暂无领用记录</div>');
            return;
        }
        var status_map = {'草稿':'gray','待审批':'orange','已批准':'blue','已拒绝':'red','已领用':'green'};
        var html = '<table class="table table-bordered table-hover">\
            <thead><tr><th>单号</th><th>物品</th><th>数量</th><th>用途</th><th>申请日期</th><th>状态</th></tr></thead><tbody>';
        data.forEach(function(row) {
            var color = status_map[row.status] || 'gray';
            html += '<tr data-status="' + row.status + '">\
                <td><a href="/app/material-requisition/' + row.name + '">' + row.name + '</a></td>\
                <td>' + (row.item_name || row.item_code) + '</td>\
                <td>' + row.qty + ' ' + row.uom + '</td>\
                <td>' + row.purpose + '</td>\
                <td>' + frappe.format(row.request_date, {fieldtype: 'Date'}) + '</td>\
                <td><span class="indicator ' + color + '">' + row.status + '</span></td>\
            </tr>';
        });
        html += '</tbody></table>';
        $('#history-table').html(html);
    }

    $('#status-filter').on('change', function() {
        var val = $(this).val();
        if (val) {
            $('#history-table tbody tr').hide();
            $('#history-table tbody tr[data-status="' + val + '"]').show();
        } else {
            $('#history-table tbody tr').show();
        }
    });
};
