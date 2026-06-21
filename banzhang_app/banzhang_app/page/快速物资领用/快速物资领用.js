frappe.pages['快速物资领用'].on_page_load = function(wrapper) {
    var page = frappe.ui.make_app_page({
        parent: wrapper,
        title: '🛒 快速物资领用',
        single_column: true
    });

    let $form = $(`
        <div class="banzhang-quick-form">
            <div class="form-group">
                <label>物品编码 <span class="text-danger">*</span></label>
                <input type="text" id="item-code" class="form-control" placeholder="输入物品编码或名称搜索...">
                <div id="item-suggestions" class="suggestions-dropdown"></div>
            </div>
            <div class="form-group">
                <label>数量 <span class="text-danger">*</span></label>
                <input type="number" id="qty" class="form-control" value="1" min="1">
            </div>
            <div class="form-group">
                <label>用途 <span class="text-danger">*</span></label>
                <input type="text" id="purpose" class="form-control" placeholder="例如：车间维修使用">
            </div>
            <div class="form-group">
                <label>备注</label>
                <textarea id="remarks" class="form-control" rows="2"></textarea>
            </div>
            <button id="btn-submit" class="btn btn-success btn-lg btn-block" style="padding:14px;font-size:18px;">
                🚀 提交领用申请
            </button>
        </div>
    `).appendTo(page.body);

    function render_suggestions(items) {
        if (!items || !items.length) { $('#item-suggestions').hide(); return; }
        let html = items.map(function(item) {
            return '<div class="suggestion-item" data-code="' + item.item_code + '">' +
                '<strong>' + item.item_code + '</strong> - ' + item.item_name +
                ' <span class="text-muted">(库存: ' + item.actual_qty + ')</span>' +
                '</div>';
        }).join('');
        $('#item-suggestions').html(html).show();
    }

    function fetch_suggestions(search) {
        frappe.call({
            method: 'banzhang_app.api.search_items_in_stock',
            args: { search_term: search || '' },
            callback: function(r) { render_suggestions(r.message); }
        });
    }

    fetch_suggestions();

    let searchTimer;
    $('#item-code').on('input', function() {
        clearTimeout(searchTimer);
        let val = $(this).val();
        searchTimer = setTimeout(function() { fetch_suggestions(val); }, val.length < 2 ? 0 : 200);
    });

    $('#item-code').on('focus', function() {
        let items = $('#item-suggestions .suggestion-item');
        if (items.length) $('#item-suggestions').show();
        else fetch_suggestions();
    });

    $('#item-code').on('blur', function() {
        setTimeout(function() { $('#item-suggestions').hide(); }, 200);
    });

    $(document).on('click', '.suggestion-item', function() {
        $('#item-code').val($(this).data('code'));
        $('#item-suggestions').hide();
    });

    $('#btn-submit').on('click', function() {
        let item_code = $('#item-code').val().trim();
        let qty = parseFloat($('#qty').val());
        let purpose = $('#purpose').val().trim();
        if (!item_code || !qty || !purpose) {
            frappe.msgprint('请填写必填项（物品、数量、用途）');
            return;
        }
        frappe.call({
            method: 'banzhang_app.api.create_requisition',
            args: { item_code: item_code, qty: qty, purpose: purpose, remarks: $('#remarks').val() },
            callback: function(r) {
                if (r.message) {
                    frappe.show_alert({
                        message: '✅ 领用申请已提交：' + r.message,
                        indicator: 'green'
                    });
                    $('#item-code, #purpose, #remarks').val('');
                    $('#qty').val(1);
                }
            }
        });
    });
};
