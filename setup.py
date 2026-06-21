from setuptools import setup, find_packages
with open("requirements.txt") as f:
	install_requires = f.read().strip().split("\n")
setup(name="banzhang_app",version="0.0.1",description="班长专用物资管理系统",author="精英养成2",author_email="banzhang@qq.com",packages=find_packages(),zip_safe=False,include_package_data=True,install_requires=install_requires)
