import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/markdown-page',
    component: ComponentCreator('/markdown-page', '53a'),
    exact: true
  },
  {
    path: '/',
    component: ComponentCreator('/', 'e77'),
    routes: [
      {
        path: '/',
        component: ComponentCreator('/', '261'),
        routes: [
          {
            path: '/',
            component: ComponentCreator('/', '889'),
            routes: [
              {
                path: '/api-reference/authentication',
                component: ComponentCreator('/api-reference/authentication', '1da'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/chat',
                component: ComponentCreator('/api-reference/chat', '658'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/connections',
                component: ComponentCreator('/api-reference/connections', '7f9'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/explore',
                component: ComponentCreator('/api-reference/explore', 'a05'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/github',
                component: ComponentCreator('/api-reference/github', '9dd'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/goals-notes-schedules',
                component: ComponentCreator('/api-reference/goals-notes-schedules', '6ab'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/issues',
                component: ComponentCreator('/api-reference/issues', 'd2e'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/overview',
                component: ComponentCreator('/api-reference/overview', 'ccd'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/platform',
                component: ComponentCreator('/api-reference/platform', 'ad4'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/profile',
                component: ComponentCreator('/api-reference/profile', '5d8'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/projects',
                component: ComponentCreator('/api-reference/projects', 'efe'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/resume',
                component: ComponentCreator('/api-reference/resume', 'a86'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/shastra-bot',
                component: ComponentCreator('/api-reference/shastra-bot', '012'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/teams',
                component: ComponentCreator('/api-reference/teams', '4c5'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/verification',
                component: ComponentCreator('/api-reference/verification', '5ef'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/api-reference/websocket',
                component: ComponentCreator('/api-reference/websocket', 'ace'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/architecture/auth-and-rbac',
                component: ComponentCreator('/architecture/auth-and-rbac', 'fed'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/architecture/background-jobs',
                component: ComponentCreator('/architecture/background-jobs', 'a6e'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/architecture/real-time',
                component: ComponentCreator('/architecture/real-time', '7bd'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/architecture/system-overview',
                component: ComponentCreator('/architecture/system-overview', '5ec'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/architecture/verification-pipeline',
                component: ComponentCreator('/architecture/verification-pipeline', 'be4'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/contributing/code-style',
                component: ComponentCreator('/contributing/code-style', 'b57'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/contributing/development-setup',
                component: ComponentCreator('/contributing/development-setup', '797'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/data-models/models',
                component: ComponentCreator('/data-models/models', '9b1'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/dev-diary/convert-note-to-issue',
                component: ComponentCreator('/dev-diary/convert-note-to-issue', '90e'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/dev-diary/goals',
                component: ComponentCreator('/dev-diary/goals', '8fa'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/dev-diary/notes-and-folders',
                component: ComponentCreator('/dev-diary/notes-and-folders', '014'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/dev-diary/schedules',
                component: ComponentCreator('/dev-diary/schedules', '2b6'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/devconnect/connections-and-feed',
                component: ComponentCreator('/devconnect/connections-and-feed', '158'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/devconnect/real-time-chat',
                component: ComponentCreator('/devconnect/real-time-chat', '8a3'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/devconnect/saved-messages',
                component: ComponentCreator('/devconnect/saved-messages', '56c'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/getting-started/docker-deploy',
                component: ComponentCreator('/getting-started/docker-deploy', '0c9'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/getting-started/environment-variables',
                component: ComponentCreator('/getting-started/environment-variables', '307'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/getting-started/quickstart',
                component: ComponentCreator('/getting-started/quickstart', 'e41'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/interview-arena/ai-resume-pipeline',
                component: ComponentCreator('/interview-arena/ai-resume-pipeline', '877'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/interview-arena/build-resume',
                component: ComponentCreator('/interview-arena/build-resume', '4f1'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/interview-arena/career-intelligence',
                component: ComponentCreator('/interview-arena/career-intelligence', '7cc'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/interview-arena/shastra-ai-bot',
                component: ComponentCreator('/interview-arena/shastra-ai-bot', '400'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/interview-arena/text-to-speech',
                component: ComponentCreator('/interview-arena/text-to-speech', 'c35'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/analytics-and-insights',
                component: ComponentCreator('/team-os/analytics-and-insights', 'b72'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/announcements',
                component: ComponentCreator('/team-os/announcements', '7e8'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/create-team-and-project',
                component: ComponentCreator('/team-os/create-team-and-project', '042'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/github-integration',
                component: ComponentCreator('/team-os/github-integration', '401'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/issue-lifecycle',
                component: ComponentCreator('/team-os/issue-lifecycle', '894'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/manage-team-members',
                component: ComponentCreator('/team-os/manage-team-members', '7cb'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/personal-projects',
                component: ComponentCreator('/team-os/personal-projects', '7eb'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/public-project-pages',
                component: ComponentCreator('/team-os/public-project-pages', 'fa1'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/submit-evidence',
                component: ComponentCreator('/team-os/submit-evidence', '3ab'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/team-os/verification-contracts',
                component: ComponentCreator('/team-os/verification-contracts', '5d7'),
                exact: true,
                sidebar: "docsSidebar"
              },
              {
                path: '/',
                component: ComponentCreator('/', 'b56'),
                exact: true,
                sidebar: "docsSidebar"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
