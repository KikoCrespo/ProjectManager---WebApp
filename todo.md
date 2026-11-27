Bakcend

# inciar projeto Node

npm init -y


# Dependencias backend 

npm install express cors dotenv multer jsonwebtoken bcrypt pg
npm install --save-dev nodemon

express → servidor web

cors → habilita o acesso do frontend

dotenv → gerencia variáveis de ambiente

multer → upload de arquivos

jsonwebtoken → autenticação JWT

bcrypt → criptografia de senha

pg → cliente PostgreSQL

nodemon → reinicia o servidor automaticamente

# ORM 

npm install prisma @prisma/client
npx prisma init

https://pris.ly/d/getting-started


Frontend Vue.js
       |
       v
Express.js (Servidor Node/API)
       |
       v
Prisma Client (ORM/DB Client)
       |
       v
PostgreSQL (Base de dados)



| Pasta         | Função                                                              |
| ------------- | ------------------------------------------------------------------- |
| `controllers` | Lida com requisição e resposta (Express)                            |
| `routes`      | Define endpoints e middlewares aplicados                            |
| `services`    | Contém regras de negócio e abstrai complexidade do controller       |
| `middlewares` | Autenticação, validação de JWT, logging                             |
| `utils`       | Funções auxiliares reutilizáveis (hash de senha, geração de tokens) |
| `prisma`      | Schema e migrations do banco                                        |
| `generated`   | Prisma Client gerado automaticamente                                |
 

----------------------------------------------------------------- // ----------------------------------------------------------- // -------------------------------------------------------- 

                                                                       *************************
                                                                       *                       *
                                                                       *         To Do         *
                                                                       *                       *
                                                                       *************************


# System

-> logs []
-> inserir refresh em cookie httponly (npm install cookie-parser)
-> decode frontend token (npm install jwt-decode)


# Empresa

-> criar []
-> associar admin []
-> editar so por superAdmin []

# user

-> criar [x]
-> JWT [x]
-> encypt pass hash [x]
-> listar [x]
-> remover [x]
-> editar [x] / proprio ou admin

# Projetos

criar tarefas e designar utilizadores[]


# Tasks 

Quando o utilizador cria uma task SO PODE associar um membro se selecionar um projeto e o membro da task tem que estar associado nesse projeto [X]

O utilizador pode criar as proprias tasks, as que quiser e PODEM OU NÃO estarem associadas a um projeto [X]

