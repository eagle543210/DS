# D-S 战略决策支持系统 (DS Strategic Decision Support System)

基于 Dempster-Shafer 证据理论与层次分析法 (AHP) 的战略决策支持系统。本系统旨在帮助用户在不确定环境下融合多源信息，进行科学的战略决策。

![Dashboard Screenshot](assets/dashboard.png)

## 核心功能

*   **多源证据融合**: 利用 DS 证据理论处理不确定性信息，解决专家意见冲突。
*   **层次分析法 (AHP)**: 提供结构化的决策建模工具，支持指标权重计算。
*   **交互式向导**: 内置 AHP 向导与专家评分向导，简化复杂的数据输入流程。
*   **可视化分析**: 实时展示决策矩阵、冲突系数 (K) 及各战略方案的置信度排名。

## 技术栈

### Backend (后端)
*   **Python**: 核心逻辑实现
*   **FastAPI**: 高性能 Web API 框架
*   **NumPy/Pandas**: 科学计算与数据处理
*   **Pydantic**: 数据验证与模型定义

### Frontend (前端)
*   **React**: 构建用户界面
*   **Vite**: 下一代前端构建工具
*   **Tailwind CSS**: 实用优先的 CSS 框架
*   **Framer Motion**: 动画库 (用于流畅的交互体验)

## 快速开始

### 环境依赖
*   Node.js (v18+)
*   Python (3.8+)

### 安装与运行

1.  **克隆仓库**
    ```bash
    git clone https://github.com/eagle543210/DS.git
    cd DS
    ```

2.  **后端启动**
    ```bash
    # 安装依赖
    pip install -r requirements.txt
    
    # 启动服务
    uvicorn backend.main:app --reload
    ```
    后端服务将运行在 `http://localhost:8000`

3.  **前端启动**
    ```bash
    cd frontend
    
    # 安装依赖
    npm install
    
    # 启动开发服务器
    npm run dev
    ```
    访问 `http://localhost:5173` 即可使用系统。

## 项目结构

```
DS/
├── backend/            # Python 后端代码
│   ├── core/           # 核心算法 (DS, AHP)
│   ├── main.py         # API 入口
│   └── ...
├── frontend/           # React 前端代码
│   ├── src/
│   │   ├── components/ # UI 组件
│   │   ├── services/   # API 调用
│   │   └── ...
│   └── ...
└── assets/             # 项目资源文件
```

## 许可证
[MIT License](LICENSE)
