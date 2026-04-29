# Apifox 任务和服务接口测试指南

## 概述

本指南提供了在Apifox中测试集合互助平台任务和服务相关接口的JSON示例文件和使用方法。

## JSON文件说明

1. **任务相关**
   - `task_publish.json`: 发布线上任务的请求体示例
   - `task_publish_offline.json`: 发布线下任务的请求体示例
   - `task_response.json`: 任务发布成功的响应示例
   - `task_categories.json`: 任务类别定义参考

2. **服务相关**
   - `service_publish.json`: 发布线上服务的请求体示例
   - `service_publish_offline.json`: 发布线下服务的请求体示例
   - `service_response.json`: 服务发布成功的响应示例
   - `service_categories.json`: 服务类别定义参考

## 在Apifox中使用这些文件

### 导入JSON示例

1. 打开Apifox，进入对应项目
2. 选择左侧菜单中的"接口管理"
3. 找到任务或服务相关的接口（如"发布任务"接口）
4. 在接口详情页面，选择"Body"标签页
5. 点击右上角的"导入"按钮
6. 选择对应的JSON文件（如`task_publish.json`）
7. 点击"确定"完成导入

### 设置Mock规则

1. 在接口详情页面，选择"Mock"标签页
2. 点击"添加Mock规则"
3. 在"响应数据"中导入对应的响应JSON文件（如`task_response.json`）
4. 设置匹配条件（可选）
5. 点击"保存"完成设置

## 任务和服务类型说明

### 任务/服务类型
- `0`: 线上
- `1`: 线下

### 任务状态
- `0`: 待审核
- `1`: 已发布
- `2`: 已接受
- `3`: 进行中
- `4`: 已完成
- `5`: 已取消
- `6`: 审核未通过

### 服务状态
- `0`: 待审核
- `1`: 已上架
- `2`: 已下架
- `3`: 审核未通过

## 接口测试流程示例

### 发布任务流程
1. 登录获取token
2. 使用token调用发布任务接口，使用`task_publish.json`作为请求体
3. 验证响应是否符合预期（参考`task_response.json`）

### 发布服务流程
1. 登录获取token
2. 使用token调用发布服务接口，使用`service_publish.json`作为请求体
3. 验证响应是否符合预期（参考`service_response.json`）

## 注意事项
- 请确保在请求头中包含有效的Authorization token
- 线下任务/服务必须包含address字段
- 任务必须包含deadline字段
- 价格(price)必须是有效的数字，且大于0 