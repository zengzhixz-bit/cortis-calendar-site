# CORTIS Photo Diary · Hana

非官方、非商业的个人项目。网站提供 2027 图片月历、随机浏览与保存，以及两个可单独安装的 macOS 工具。壁纸每天随机，屏保每天按日期显示。

## 来源与联系

参考网站：[CORTIS 2027 Photo Calendar](https://cortis-2027-calendar.pages.dev/)。原站作者：[@dylanndk](https://www.threads.com/@dylanndk)。照片、CORTIS 品牌标识及相关素材属于各自权利人。月历样式和图形根据原站适配，图片按需从原站加载。

本项目与 CORTIS、BIGHIT MUSIC、HYBE 无关联，亦未获其认可。如权利人认为素材使用涉及侵权，或需要补充署名、更正来源，请联系 **heejju0103@126.com**。收到通知后，将尽快核实并删除或调整相关内容。来源署名与删除联系说明不代表已获得素材授权。

## 本地预览

```bash
python3 -m http.server 8080 --directory docs
```

打开 `http://localhost:8080`。使用随机浏览和月历需要能访问原站；没有批量打包 365 张照片。方向修正在浏览器中进行。

## GitHub Pages

GitHub Pages 从 `main` 分支的 `docs/` 发布。更新网页后提交并推送 `main` 即可。

Hana 负责需求、产品取舍、视觉反馈与实际体验验收，Codex 协作完成代码和资源整理。
