import frappe

def get_permission_query_conditions(user):
    if not user:
        user = frappe.session.user
    roles = frappe.get_roles(user)
    if "云梅-仓库" in roles:
        return ""
    if "班长" in roles:
        return f"`tabMaterial Requisition`.`requested_by` = {frappe.db.escape(user)}"
    return ""

def material_requisition_has_permission(doc, user=None, permission_type=None):
    if not user:
        user = frappe.session.user
    roles = frappe.get_roles(user)
    if "云梅-仓库" in roles:
        return True
    if "班长" in roles:
        if doc.requested_by != user:
            return False
    return True
