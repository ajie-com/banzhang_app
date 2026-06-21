import frappe
from frappe.utils import today

@frappe.whitelist()
def get_stock_balance():
    if "班长" not in frappe.get_roles():
        frappe.throw("无权查看库存")
    return frappe.db.sql("""
        SELECT b.item_code, i.item_name, b.warehouse,
               b.actual_qty, i.stock_uom
        FROM `tabBin` b
        JOIN `tabItem` i ON b.item_code = i.item_code
        WHERE b.actual_qty > 0
        ORDER BY b.warehouse, b.item_code
    """, as_dict=1)

@frappe.whitelist()
def search_items_in_stock(search_term=None):
    if "班长" not in frappe.get_roles():
        frappe.throw("无权操作")
    conditions = ""
    if search_term:
        conditions = "AND (b.item_code LIKE %(search)s OR i.item_name LIKE %(search)s)"
    limit = 50 if not search_term else 10
    return frappe.db.sql(f"""
        SELECT DISTINCT b.item_code, i.item_name, b.actual_qty
        FROM `tabBin` b
        JOIN `tabItem` i ON b.item_code = i.item_code
        WHERE b.actual_qty > 0 AND i.disabled = 0 {conditions}
        ORDER BY b.actual_qty DESC, b.item_code
        LIMIT %(limit)s
    """, {"search": f"%{search_term}%" if search_term else "", "limit": limit}, as_dict=1)

@frappe.whitelist()
def get_requisition_history():
    user = frappe.session.user
    if "班长" not in frappe.get_roles(user):
        frappe.throw("无权查看")
    return frappe.get_all(
        "Material Requisition",
        filters={"requested_by": user},
        fields=["name", "item_code", "item_name", "qty", "uom",
                "purpose", "request_date", "status"],
        order_by="creation desc"
    )

@frappe.whitelist()
def create_requisition(item_code, qty, purpose, remarks=None):
    if not frappe.has_permission("Material Requisition", "create"):
        frappe.throw("无权创建领用单")
    doc = frappe.new_doc("Material Requisition")
    doc.item_code = item_code
    doc.qty = float(qty)
    doc.purpose = purpose
    doc.remarks = remarks
    doc.requested_by = frappe.session.user
    doc.request_date = today()
    doc.status = "待审批"
    doc.insert()
    return doc.name

@frappe.whitelist()
def get_pending_requisitions():
    if "云梅-仓库" not in frappe.get_roles():
        frappe.throw("无权操作")
    return frappe.get_all(
        "Material Requisition",
        filters={"status": "待审批"},
        fields=["name", "item_code", "item_name", "qty", "uom",
                "purpose", "requested_by", "request_date", "status"],
        order_by="creation asc"
    )

@frappe.whitelist()
def approve_requisition(name):
    if "云梅-仓库" not in frappe.get_roles():
        frappe.throw("无权审批")
    doc = frappe.get_doc("Material Requisition", name)
    if doc.status != "待审批":
        frappe.throw(f"当前状态为「{doc.status}」，不可批准")
    doc.status = "已批准"
    doc.save(ignore_permissions=True)
    return {"success": True, "message": f"{name} 已批准"}

@frappe.whitelist()
def reject_requisition(name):
    if "云梅-仓库" not in frappe.get_roles():
        frappe.throw("无权审批")
    doc = frappe.get_doc("Material Requisition", name)
    if doc.status != "待审批":
        frappe.throw(f"当前状态为「{doc.status}」，不可拒绝")
    doc.status = "已拒绝"
    doc.save(ignore_permissions=True)
    return {"success": True, "message": f"{name} 已拒绝"}
