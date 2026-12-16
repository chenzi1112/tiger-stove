# 晋阳考古・数字展厅（夜游晋阳 · 五器精修 · 鉴宝台）

三件文物的三维数字专题，配合互动工坊与鉴宝台小游戏。本轮升级为「夜游晋阳」视觉，
并换用精修模型（虎形灶 12 件、鸟尊 8 件、镇墓兽 33 件，高精度源文件在 `outputs/发布/晋阳五器_精修模型_Blender与GLB.zip`）。

线上地址：<https://chenzi1112.github.io/tiger-stove/>

## 页面

| 页面 | 内容 |
| --- | --- |
| `index.html` | 展厅首页：夜游晋阳主视觉，三件文物 3D 转盘，集印册进度 |
| `tiger.html` | 虎形灶专题：六章滚动叙事 + 可拆解三维模型 |
| `bird.html` | 鸟尊专题：六章滚动叙事 + 三维模型 + 细节观察 |
| `guardians.html` | 镇墓兽专题：三件北齐陶塑的形制、彩绘与护佑寓意 |
| `bird-study.html` | 鸟尊「寻纹识器」：旋转文物找四处细节 |
| `guardians-study.html` | 镇墓兽「辨相归位」：把形貌说明拖到对应个体 |
| `bird-game.html` | 互动工坊「拼羽成尊」：交换铜片、转动拼回鸟尊三种姿态 |
| `guardians-game.html` | 互动工坊「守望辨影」：翻牌记忆配对正面与侧影 |
| `lab.html` | 鉴宝台：探纹寻宝（按局部图找位置）与照影定姿（拖动匹配角度），各五关 |
| `assemble.html` | 动手组装：釜、甑、四节烟筒、提链归位 |

展厅、专题与游戏之间通过 `?select=tiger|bird|guardians` 传递选中项；集印册进度保存在
`localStorage`（`jinyang:seal:*`）。

## 资源

```
index/tiger/bird/guardians.html + 各游戏页 + lab.html + assemble.html
assets/                    构建后的 JS / CSS / 音效（*-score-*.m4a）与共享 chunk
night/                     夜游视觉、hall/lab/quest 脚本、背景图、字体、贴图
models/tiger-stove-desktop.glb     14.2 MB  虎形灶桌面版
models/tiger-stove-mobile.glb       6.3 MB  虎形灶移动版
models/bird-zun-desktop.glb         9.5 MB  鸟尊桌面版
models/bird-zun-mobile.glb          3.7 MB  鸟尊移动版
models/guardians-desktop.glb       20.8 MB  镇墓兽桌面版（三件）
models/guardians-mobile.glb         7.1 MB  镇墓兽移动版
models/*-asset-report.json                  模型优化报告
og-*.jpg                                   社交分享封面（1200×630）
qr-share.png                               分享图二维码
sw.js                                      Service Worker
```

## 加载与缓存

GitHub Pages 版默认高清。首页只请求当前展品，先显示可旋转的轻量模型，再保持视角换成高清模型。桌面版三件模型约 9.9、14.5 和 20.8 MB，窄屏使用移动高清模型。省流量或 2G 网络默认按需加载，高清下载失败时仍可旋转并重试。分展厅、鉴宝台与三维互动默认直载对应的高清模型。在分展厅点击「切换流畅版」或使用 `?quality=quick` 可加载轻量模型。用 `?quality=hd` 可在省流量模式下主动加载高清资源。

集印册无需集齐印鉴即可生成 2160 × 2880 PNG。三个游戏的完成纪念图为 2160 × 2700 PNG，可预览、下载或在支持的设备上分享。

在「关于展厅」中可查看、保存《墨见晋阳》两款校院版海报。也可直接访问 [海报](https://chenzi1112.github.io/tiger-stove/#poster)，关闭海报后再启动三维。

Service Worker 按版本缓存已访问的资源，HTML 命中时后台更新，跳过 Range 请求。修改未带哈希的资源时同步更新 sw.js 内 VERSION。首页样式与脚本已内联，更新时请通过项目源文件中的 src/home.mjs 重新构建。

## 部署说明

`dist/` 即站点全部内容（静态文件，无构建步骤；`night/viewer.js` 如需改动用
`npm run build:viewer` 重新打包）。页面内资源全部使用相对路径，可放在任意子路径。

分享封面通过 `og:image` / `twitter:image` 引用，必须写绝对地址；当前写死为
`https://chenzi1112.github.io/tiger-stove/`，若绑定自定义域名需同步修改各页面 meta。

高精度 `assembly.blend` 与 `exports/model.glb` 属于源资产，无需上传到 Pages。
