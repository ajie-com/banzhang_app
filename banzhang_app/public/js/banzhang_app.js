frappe.provide('banzhang');
$(document).on('app_ready', function() {
    init_banzhang_mode();
});
function init_banzhang_mode() {
    if (!frappe.user.has_role('班长')) return;
    var deskPath = '/desk/%E7%8F%AD%E9%95%BF%E5%B7%A5%E4%BD%9C%E5%8F%B0';
    if (window.location.pathname === '/desk' || window.location.pathname === '/app') {
        window.location.replace(deskPath);
        return;
    }
    $('body').addClass('banzhang-mode');
    $('.standard-sidebar-section').each(function() {
        let $sec = $(this);
        let is_mine = $sec.find('a[href*="班长工作台"]').length > 0 ||
                      $sec.find('.sidebar-item-label:contains("班长")').length > 0;
        if (!is_mine) $sec.hide();
    });
    $('#navbar-search').hide();
    $('.navbar .nav-item').not(':has(.avatar)').not(':has([data-path*="班长"])').hide();
    $(document).on('form-load', function(e, frm) {
        if (frm.doctype === 'Material Requisition') {
            frm.page.wrapper.find('.form-sidebar').hide();
            if (frm.is_new()) {
                setTimeout(() => frm.fields_dict.item_code.$input.focus(), 400);
                frm.page.set_primary_action('🛒 提交领用', () => frm.save());
            }
        }
    });

    $(document).on('list-load', function(e, list) {
        if (list.doctype === 'Material Requisition') {
            list.page.$page.find('.btn-primary').css({padding: '10px 20px', fontSize: '15px'});
        }
    });
}
