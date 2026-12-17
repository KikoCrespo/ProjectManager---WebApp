import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import HomePage from '../views/HomePage.vue'
import SideBar from '@/components/SideBar.vue'
import BoardPage from '@/views/KabanBoard.vue'
import addProjectsView from '@/views/addProjectsView.vue'
import MyProjectsView from '@/views/MyProjectsView.vue'
import allProjectsView from '@/views/allProjectsView.vue'
import ProjectDetailsView from '@/views/ProjectDetailsView.vue'
import UserDetailsView from '@/views/UserDetailsView.vue'
import aiInterfaceView from '@/views/aiInterfaceView.vue'
import HomeDashboard from '@/components/HomeDashboard.vue'
import TaskDetailsView from '@/views/TaskDetailsView.vue'


const routes = [
  { path: '/login', name: 'Login', component: LoginPage },
  {
    path: '/', name: 'slash', component: HomePage,
    redirect: '/home', 
    children: [
      {
        path: '/home',
        name: 'HomeDahboard',
        component: HomeDashboard,
      },
      {
        path: '/board',
        name: 'board',
        component: BoardPage,
      },
      {
        path: '/addProjects',
        name: 'projects',
        component: addProjectsView,
      },
      {
        path: '/myProjects',
        name: 'myProjects',
        component: MyProjectsView,
      },
      {
        path: '/allProjects',
        name: 'allProjects',
        component: allProjectsView,
      },{
        path: '/projects/:id',
        name: 'ProjectDetails',
        component: ProjectDetailsView,
        props: true,
      }
      ,
      {
        path: '/details/:id',
        name: 'UserDetails',
        component: UserDetailsView,
        props: true,
      },
      {
        path: '/ai',
        name: 'AIInterface',
        component: aiInterfaceView,
      },
      {
        path: '/tasks/:id',
        name: 'TaskDetails',
        component: TaskDetailsView,
        props: true,
      }
    ],
  },
  { path: '/sidebar', name: 'SideBar', component: SideBar },

]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
