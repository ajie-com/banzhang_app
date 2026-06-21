import frappe
import json

def execute():
    role_name = "班长"
    module_name = "Banzhang App"
    workspace_name = "班长工作台"

    if not frappe.db.exists("Role", role_name):
        role = frappe.new_doc("Role")
        role.role_name = role_name
        role.desk_access = 1
        role.insert(ignore_permissions=True)

    if not frappe.db.exists("Module Def", module_name):
        mod = frappe.new_doc("Module Def")
        mod.module_name = module_name
        mod.app_name = "banzhang_app"
        mod.insert(ignore_permissions=True)

    if frappe.db.exists("Workspace", workspace_name):
        return

    ws = frappe.new_doc("Workspace")
    ws.name = workspace_name
    ws.title = workspace_name
    ws.content = json.dumps([
        {"type": "header", "data": {"text": workspace_name, "level": 2, "col": 12}},
        {"type": "shortcut", "data": {"shortcut_name": "物资领用", "col": 4}},
        {"type": "shortcut", "data": {"shortcut_name": "库存查看", "col": 4}},
        {"type": "shortcut", "data": {"shortcut_name": "领用历史", "col": 4}}
    ])
    ws.is_standard = 1
    ws.public = 1
    ws.module = module_name
    ws.append("roles", {"role": role_name})

    ws.append("shortcuts", {
        "label": "🛒 物资领用",
        "type": "Page",
        "link_to": "快速物资领用",
        "icon": "shopping-cart",
        "color": "Green"
    })
    ws.append("shortcuts", {
        "label": "🏪 库存查看",
        "type": "Page",
        "link_to": "库存查看",
        "icon": "warehouse",
        "color": "Blue"
    })
    ws.append("shortcuts", {
        "label": "📋 领用历史",
        "type": "Page",
        "link_to": "领用历史",
        "icon": "file-text",
        "color": "Orange"
    })
    ws.insert(ignore_permissions=True)

    if not frappe.db.exists("Desktop Icon", workspace_name):
        icon = frappe.new_doc("Desktop Icon")
        icon.label = workspace_name
        icon.link_type = "Workspace Sidebar"
        icon.link_to = workspace_name
        icon.icon_type = "Link"
        icon.standard = 1
        icon.icon = "grid"
        icon.insert(ignore_permissions=True, ignore_links=True, ignore_if_duplicate=True)
