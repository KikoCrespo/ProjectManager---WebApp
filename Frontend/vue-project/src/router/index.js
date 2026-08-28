import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../views/LoginPage.vue'
import HomePage from '../views/HomePage.vue'
import SideBar from '@/components/SideBar.vue'
import BoardPage from '@/views/KabanBoard.vue'
import addProjectsView from '@/views/addProjectsView.vue'
import MyProjectsView from '@/views/MyProjectsView.vue'
import allProjectsView from '@/views/allProjectsView.vue'
import ProjectDetailsView from '@/views/ProjectDetailsView.vue'

const routes = [
  { path: '/login', name: 'Login', component: LoginPage },
  {
    path: '/', name: 'HomePage', component: HomePage, 
    children: [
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
    ],
  },
  { path: '/sidebar', name: 'SideBar', component: SideBar },

]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
