from . import __version__ as app_version

app_name = "banzhang_app"
app_title = "班长工作台"
app_publisher = "精英养成2"
app_description = "班长专用物资管理系统"
app_email = "banzhang@qq.com"
app_license = "MIT"

app_include_js = "/assets/banzhang_app/js/banzhang_app.js"
app_include_css = "/assets/banzhang_app/css/banzhang_app.css"

permission_query_conditions = {
    "Material Requisition": "banzhang_app.permissions.get_permission_query_conditions"
}
has_permission = {
    "Material Requisition": "banzhang_app.permissions.material_requisition_has_permission"
}

after_install = [
    "banzhang_app.patches.create_banzhang_workspace.execute",
    "banzhang_app.patches.create_approval_workspace.execute"
]

fixtures = [
    {"dt": "Role", "filters": [["name", "=", "班长"]]},
    {"dt": "Role", "filters": [["name", "=", "云梅-仓库"]]},
    {"dt": "Module Def", "filters": [["name", "=", "Banzhang App"]]},
    {"dt": "Workspace", "filters": [["name", "=", "班长工作台"]]},
    {"dt": "Workspace", "filters": [["name", "=", "物资领用审批工作台"]]},
    {"dt": "DocType", "filters": [["name", "=", "Material Requisition"]]},
    {"dt": "Page", "filters": [["module", "=", "Banzhang App"]]}
]
