# 蜜雪冰城官网与管理后台

图片中课程案例的轻量重写版：**Vue 3 官网 + Vue 3 管理后台 + Express + MySQL（Sequelize ORM）**。

只实现了题目要求的主干功能，没有加入搜索、筛选、分页、图表、购物车、订单、权限控制等加分项。
所有饮品数据都通过后端接口读写 MySQL，源码和初始化脚本里没有任何商品种子数据。

![官网首页](docs/screenshots/home.png)

![管理后台](docs/screenshots/admin.png)

> 截图为本地实际运行页面。图中的 6 款饮品是验证时通过 `POST /api/products` 写入本机 MySQL 的数据，仓库中没有这些数据，也不包含商品 seed 脚本。

## 一、功能范围

### 官网（普通用户）

- 首页：品牌展示区 + 从 MySQL 读取的饮品卡片列表。
- 饮品详情：动态路由 `/products/:id`，刷新页面后仍可正常加载。
- 库存为 0 时显示“暂时售罄”，其余显示“现货供应”。
- 加载中、空数据、请求失败和 404 页面都有对应提示。

### 管理后台（管理员）

- 饮品列表：展示图片、名称、分类、价格、库存和简介。
- 新增饮品：表单校验通过后调用 `POST /api/products`，写入 MySQL。
- 编辑饮品：从详情接口回显数据，调用 `PUT /api/products/:id`。
- 删除饮品：浏览器确认后调用 `DELETE /api/products/:id`。
- 表单有前端必填/格式校验；后端也会再次校验并返回字段错误。

> 按“不做加分项 / 权限控制”的要求，本项目**没有登录鉴权**，管理后台入口直接在 `/admin/products`。
> 这是本地课程演示项目，后端默认只监听 `127.0.0.1`。如果要公开部署，请自行限制后台访问。

## 二、技术栈

| 部分 | 技术 |
| --- | --- |
| 前端 | Vue 3（Composition API）、Vue Router 4、Vite 6、原生 CSS |
| 后端 | Node.js、Express 4、Sequelize 6 |
| 数据库 | MySQL 8.x、mysql2、字符集 `utf8mb4` |
| 开发工具 | `node --watch`、`concurrently` |

## 三、快速开始

### 1. 环境准备

- Node.js **20.19 或更高**（本项目在 Node.js 24.19.0 下验证）。
- npm（随 Node.js 安装）。
- MySQL **8.x**。可以直接用电脑上已有的 MySQL，也可以用项目自带的脚本启动一个只用于本项目的 MySQL。

> Windows PowerShell 如果提示“禁止运行脚本 / npm.ps1 cannot be loaded”，把命令里的 `npm` 写成 `npm.cmd` 即可。

### 2. 首次安装

在项目根目录执行：

```powershell
# 安装根目录的 concurrently
npm install

# 安装后端和前端依赖
npm run setup

# 准备环境变量（项目已有 .env 时跳过）
Copy-Item .env.example .env
```

`.env.example` 默认使用项目自带的本地 MySQL（端口 **3308**）。

### 3. 准备数据库并启动

推荐使用项目脚本启动本地 MySQL（不会改动系统已有的 MySQL）：

```powershell
# 首次会自动初始化数据目录（需要本机已安装 MySQL 8.x）
npm run db:local:start

# 创建 mixue_shop 数据库和 products 表；只建结构，不写入饮品
npm run db:init

# 同时启动 Express（3000）和 Vite（5173）
npm run dev
```

打开：

- 官网：<http://127.0.0.1:5173/>
- 管理后台：<http://127.0.0.1:5173/admin/products>
- 后端健康检查：<http://127.0.0.1:3000/api/health>

首次打开官网时菜单是空的，这是正常的：数据库里没有预置饮品。进入管理后台点击“新增饮品”，保存后回到官网即可看到。

本地 MySQL 的数据保存在 `.local/mysql/data`，已被 `.gitignore` 忽略。常用管理命令：

```powershell
npm run db:local:status   # 查看是否运行
npm run db:local:stop     # 正常关闭
```

如果脚本找不到 `mysqld`，先确认 MySQL 已安装，或设置环境变量 `MYSQLD_PATH` 指向 `mysqld.exe`。
如果 3308 端口已被占用，可同时修改 `.env` 里的 `LOCAL_DB_PORT` 和 `DB_PORT`。

### 4. 改用本机已有的 MySQL（可选）

不使用 `db:local:start`，先自行创建数据库（需要 `utf8mb4`）：

```sql
CREATE DATABASE mixue_shop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

然后把 `.env` 里的连接信息改成自己的 MySQL，例如：

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=mixue_shop
DB_USER=root
DB_PASSWORD=你的密码
```

再执行 `npm run db:init` 和 `npm run dev` 即可。

### 5. 单端口运行构建后的页面（可选）

```powershell
npm run build
npm start
```

打开 <http://127.0.0.1:3000/>。Express 检测到 `client/dist/index.html` 后会同时托管 Vue 页面；刷新 `/products/2`、`/admin/products` 等前端路由也能正常显示。此方式仍需 MySQL 已启动。

### 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run setup` | 安装前后端依赖 |
| `npm run dev` | 同时启动后端（3000）和前端 Vite（5173） |
| `npm run db:init` | 建库、建表（不写入饮品） |
| `npm run db:local:start` / `stop` / `status` | 启动、关闭、查看项目专用 MySQL（3308） |
| `npm run build` | 构建前端到 `client/dist` |
| `npm start` | 启动 Express，并在存在构建产物时托管前端 |

> 修改后端端口时，需要同步修改 `client/vite.config.js` 中代理的 `target` 端口。

## 四、项目结构

```text
.
├─ client/                          # Vue 3 前端
│  ├─ public/images/                # 本地 SVG 插画（只作静态素材）
│  ├─ src/
│  │  ├─ api/                       # fetch 封装、饮品接口
│  │  ├─ assets/main.css            # 全站样式
│  │  ├─ components/
│  │  │  ├─ ProductCard.vue         # 官网饮品卡片
│  │  │  └─ AdminProductForm.vue    # 新增/编辑共用表单
│  │  ├─ layouts/                   # 官网布局、后台布局
│  │  ├─ router/index.js            # 路由配置
│  │  ├─ utils/format.js            # 价格格式化
│  │  └─ views/                     # 首页、详情、后台列表、表单、404
│  └─ vite.config.js                # 端口与 /api 代理
├─ server/                          # Express 后端
│  ├─ src/
│  │  ├─ config/env.js              # 读取根目录 .env
│  │  ├─ controllers/               # 饮品接口控制器
│  │  ├─ middleware/                # 访问日志、统一错误处理
│  │  ├─ models/                    # Sequelize 连接与 Product 模型
│  │  ├─ routes/productRoutes.js    # /api/products 路由
│  │  ├─ scripts/initDb.js          # 建库、建表
│  │  ├─ utils/                     # 参数校验、HttpError、asyncHandler
│  │  ├─ app.js                     # 中间件、路由、静态托管
│  │  └─ server.js                  # 启动入口
│  └─ package.json
├─ scripts/local-db.mjs             # 可选的本地 MySQL 启动脚本
├─ docs/screenshots/                # 实际运行截图
├─ .env.example                     # 环境变量模板
├─ .gitignore
├─ package.json
└─ README.md
```

## 五、数据库设计

数据库 `mixue_shop`，只包含一张业务表 `products`（InnoDB、`utf8mb4_unicode_ci`）。表结构由 Sequelize 模型定义，`sequelize.sync()` 自动建表。

| 字段 | 类型 | 约束 | 说明 |
| --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | 主键、自增 | 饮品编号 |
| `name` | `VARCHAR(60)` | 非空 | 饮品名称 |
| `category` | `VARCHAR(30)` | 非空 | 饮品分类，如奶茶、果茶、冰淇淋 |
| `price` | `DECIMAL(10,2)` | 非空 | 价格（元），模型读取后转为 Number |
| `stock` | `INT UNSIGNED` | 非空、默认 0 | 库存（杯） |
| `description` | `TEXT` | 非空、默认空字符串 | 饮品简介 |
| `image_url` | `VARCHAR(500)` | 非空、默认空字符串 | 图片地址，允许站内路径或 http(s) 地址 |
| `created_at` | `DATETIME` | 非空 | Sequelize 自动维护 |
| `updated_at` | `DATETIME` | 非空 | Sequelize 自动维护 |

### 为什么没有商品初始化数据

- `npm run db:init` 只执行 `CREATE DATABASE`（DDL）和 `sequelize.sync()`，不会 `bulkCreate` 或插入任何饮品。
- 控制器里的查询、新增、修改、删除全部使用 Sequelize 模型方法（`findAll`、`findByPk`、`create`、`update`、`destroy`），没有用 SQL 拼接业务数据。
- 仓库里没有 `seed` 脚本。演示用的 6 条数据只存在于本机 `.local/mysql/data` 中，并且是验证时通过后台新增接口写入的。
- 按题目的例外说明，本项目没有用户表；因为权限控制被列为加分项，本项目按“不加分项”的要求不实现登录。

## 六、接口设计

统一响应格式：

```json
{ "success": true, "data": {} }
```

出错时返回：

```json
{ "success": false, "message": "错误说明", "errors": { "字段": "字段错误" } }
```

`errors` 只在字段校验失败时出现。

| 方法 | 地址 | 用途 | 成功状态码 |
| --- | --- | --- | --- |
| GET | `/api/health` | 健康检查，并验证数据库连接 | 200 |
| GET | `/api/products` | 查询全部饮品（按 id 升序） | 200 |
| GET | `/api/products/:id` | 查询一款饮品 | 200 |
| POST | `/api/products` | 新增饮品 | 201 |
| PUT | `/api/products/:id` | 修改饮品（提交完整字段） | 200 |
| DELETE | `/api/products/:id` | 删除饮品 | 200 |

新增/修改的请求体示例：

```json
{
  "name": "饮品名称",
  "category": "奶茶",
  "price": 8,
  "stock": 100,
  "description": "饮品简介",
  "imageUrl": "/images/milk-tea.svg"
}
```

后端校验规则：

- `name`：去掉首尾空格后必填，最多 60 个字符。
- `category`：去掉首尾空格后必填，最多 30 个字符。
- `price`：非负数字，最多两位小数，最大 `999999.99`。
- `stock`：非负整数，最大 `999999`。
- `description`：选填，最多 500 个字符。
- `imageUrl`：选填，最多 500 个字符；非空时只能是以 `/` 开头的站内路径或 `http(s)` 地址。
- 只接受以上白名单字段，其他字段会被忽略。

状态码：参数错误 / 非法 JSON → `400`；请求体过大 → `413`；饮品或接口不存在 → `404`；未预期错误 → `500`（返回统一提示，不暴露堆栈）。

## 七、课程知识点对照

| 要求 | 项目中的体现 |
| --- | --- |
| Vue 3 组件化开发 | `ProductCard`、`AdminProductForm`、两种布局及多个页面组件 |
| 响应式数据 `ref` / `reactive` | 各页面用 `ref` 管理列表、加载和错误状态；`AdminProductForm` 用 `reactive` 管理表单和字段错误 |
| 计算属性 `computed` | `HomeView` 的饮品数量、`ProductCard` 的图片地址和售罄状态、表单的预览地址和按钮文字 |
| 侦听 `watch` | `ProductDetailView` 监听路由参数 `id` 重新加载；`AdminProductForm` 监听父组件传入的数据同步表单，并监听输入清除错误 |
| 条件与列表渲染 | 加载 / 错误 / 空数据用 `v-if / v-else`；饮品卡片和后台表格用 `v-for` |
| 路由配置与传参 | `router/index.js` 的嵌套路由；`/products/:id` 与 `/admin/products/:id/edit` 使用动态参数和 `props: true`；另有 404 通配路由 |
| 组件通信 | `AdminProductForm` 通过 `props` 接收初始值、保存状态和错误，通过 `emit('submit')` / `emit('cancel')` 通知父组件；父组件负责调用接口 |
| Express 路由设计 | `routes/productRoutes.js` 把五个 CRUD 地址交给控制器；与健康检查路由分开 |
| 中间件使用 | `express.json()`、自定义 `requestLogger`、API 404 中间件、统一 `errorHandler` |
| 请求参数与响应设置 | 列表/详情/删除用 `req.params.id`，新增/修改用 `req.body`；统一用 `res.status(...).json(...)` 返回 |
| ORM 操作数据库 | `Product` 模型对应 `products` 表；控制器全部用 Sequelize 模型方法，无原生 SQL 业务查询 |
| 基本错误处理 | 参数校验、404、非法 JSON、过大请求体、异步异常统一交给错误中间件；前端显示加载失败与字段错误 |

## 八、本地验证记录

- MySQL 8.0.46 实际启动，`products` 表通过初始化和 `sequelize.sync()` 创建。
- **37 项接口检查**通过：健康检查、空表、字段校验、非法 JSON、400/404/413、新增、查询、修改、删除及修改后持久化；测试数据最后恢复为 6 条。
- **38 项浏览器检查**通过：官网卡片来自真实接口、详情路由刷新、后台新增/编辑/删除全流程、官网同步变化、404 页面、桌面与手机宽度无整页横向溢出。
- `npm run build` 与 `npm start` 单端口生产模式验证通过；`npm run dev` 双端口开发模式也实际启动并做过浏览器冒烟检查。
