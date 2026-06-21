frappe.provide('banzhang');
$(document).on('app_ready', function() {
    setTimeout(init_banzhang_mode, 800);
});
function init_banzhang_mode() {
    if (!frappe.user.has_role('班长')) return;
    $('body').addClass('banzhang-mode');
    $('.standard-sidebar-section').each(function() {
        let $sec = $(this);
        let is_mine = $sec.find('a[href*="班长工作台"]').length > 0 ||
                      $sec.find('a[href*="bz-"]').length > 0 ||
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
}
