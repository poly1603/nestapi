import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'NestAPI 文档',
  description: '企业级 NestJS 后端 API 文档',
  lang: 'zh-CN',

  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '指南', link: '/guide/' },
      { text: 'API 参考', link: '/api/' },
      { text: 'Swagger', link: 'http://localhost:3003/docs' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '入门',
          items: [
            { text: '简介', link: '/guide/' },
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '环境配置', link: '/guide/configuration' },
          ]
        },
        {
          text: '核心概念',
          items: [
            { text: '认证授权', link: '/guide/authentication' },
            { text: '角色权限', link: '/guide/authorization' },
          ]
        }
      ],
      '/api/': [
        {
          text: '认证模块',
          items: [
            { text: '用户认证', link: '/api/auth' },
            { text: '用户管理', link: '/api/users' },
            { text: '角色管理', link: '/api/roles' },
            { text: '权限管理', link: '/api/permissions' },
          ]
        },
        {
          text: '第三方登录',
          items: [
            { text: 'OAuth 登录', link: '/api/oauth' },
          ]
        },
        {
          text: '支付模块',
          items: [
            { text: '支付接口', link: '/api/payment' },
          ]
        },
        {
          text: '系统模块',
          items: [
            { text: '菜单管理', link: '/api/menus' },
            { text: '部门管理', link: '/api/departments' },
            { text: '字典管理', link: '/api/dictionaries' },
            { text: '系统配置', link: '/api/configs' },
            { text: '定时任务', link: '/api/tasks' },
          ]
        },
        {
          text: '功能模块',
          items: [
            { text: '文件管理', link: '/api/files' },
            { text: '通知管理', link: '/api/notifications' },
            { text: '验证码', link: '/api/captcha' },
            { text: '短信服务', link: '/api/sms' },
            { text: '邮件服务', link: '/api/email' },
            { text: '实时聊天', link: '/api/chat' },
            { text: '数据导出', link: '/api/export' },
          ]
        },
        {
          text: '日志模块',
          items: [
            { text: '操作日志', link: '/api/operation-logs' },
            { text: '登录日志', link: '/api/login-logs' },
            { text: 'API日志', link: '/api/api-logs' },
            { text: '在线用户', link: '/api/online-users' },
          ]
        },
      ]
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ldesign' }
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024 LDesign'
    },

    search: {
      provider: 'local'
    }
  }
})
