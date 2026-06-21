import frappe
import json

def execute():
    role_name = "云梅-仓库"
    module_name = "Banzhang App"
    workspace_name = "物资领用审批工作台"

    if not frappe.db.exists("Role", role_name):
        role = frappe.new_doc("Role")
        role.role_name = role_name
        role.desk_access = 1
        role.insert(ignore_permissions=True)

    if frappe.db.exists("Workspace", workspace_name):
        return

    ws = frappe.new_doc("Workspace")
    ws.name = workspace_name
    ws.title = workspace_name
    ws.content = json.dumps([
        {"type": "header", "data": {"text": workspace_name, "level": 2, "col": 12}},
        {"type": "shortcut", "data": {"shortcut_name": "物资领用审批", "col": 12}}
    ])
    ws.is_standard = 1
    ws.public = 1
    ws.module = module_name
    ws.append("roles", {"role": role_name})

    ws.append("shortcuts", {
        "label": "📋 物资领用审批",
        "type": "Page",
        "link_to": "物资领用审批",
        "icon": "check-circle",
        "color": "Blue"
    })

    ws.insert(ignore_permissions=True)

    if not frappe.db.exists("Desktop Icon", workspace_name):
        icon = frappe.new_doc("Desktop Icon")
        icon.label = workspace_name
        icon.link_type = "Workspace Sidebar"
        icon.link_to = workspace_name
        icon.icon_type = "Link"
        icon.standard = 1
        icon.icon = "check-circle"
        icon.bg_color = "blue"
        icon.insert(ignore_permissions=True, ignore_links=True, ignore_if_duplicate=True)
