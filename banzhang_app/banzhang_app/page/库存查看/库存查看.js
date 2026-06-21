frappe.pages['库存查看'].on_page_load = function(wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: '🏪 实时库存查看',
        single_column: true
    });
    page.add_inner_button('🔄 刷新', function() { load_stock(); });
    $('\
        <div class="banzhang-stock-container">\
            <div class="banzhang-search-box">\
                <input type="text" id="stock-search" class="form-control" placeholder="🔍 搜索物品编码或名称...">\
            </div>\
            <div id="stock-table" class="banzhang-stock-table"></div>\
        </div>\
    ').appendTo(page.body);

    load_stock();

    function load_stock() {
        frappe.call({
            method: 'banzhang_app.api.get_stock_balance',
            callback: function(r) {
                if (r.message) render_table(r.message);
            }
        });
    }

    function render_table(data) {
        var html = '<table class="table table-bordered table-striped">\
            <thead><tr><th>物品编码</th><th>物品名称</th><th>仓库</th><th style="text-align:center">可用数量</th><th>单位</th></tr></thead><tbody>';
        data.forEach(function(row) {
            var color = row.actual_qty > 10 ? 'green' : (row.actual_qty > 0 ? 'orange' : 'red');
            html += '<tr><td>' + row.item_code + '</td><td>' + row.item_name + '</td><td>' + row.warehouse + '</td>\
                <td style="text-align:center;font-weight:bold;color:' + color + '">' + row.actual_qty + '</td><td>' + row.stock_uom + '</td></tr>';
        });
        html += '</tbody></table>';
        $('#stock-table').html(html);
    }

    $('#stock-search').on('keyup', function() {
        var val = $(this).val().toLowerCase();
        $('#stock-table tbody tr').filter(function() {
            $(this).toggle($(this).text().toLowerCase().indexOf(val) > -1);
        });
    });
};
