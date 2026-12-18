# Project Manager

Aplicação web para gestão de projetos e tarefas, com autenticação, colaboração entre membros, gestão de clientes e apoio de um assistente de IA local.

## Funcionalidades

- Autenticação de utilizadores com JWT e renovação de sessão através de cookie.
- Gestão de utilizadores, empresas e clientes.
- Criação e consulta de projetos, incluindo associação de membros.
- Gestão de tarefas, estados, responsáveis e colaboradores.
- Anexos em tarefas e ficheiros associados a projetos.
- Interface com vistas de projetos, detalhes de tarefas e quadro Kanban.
- Chat de IA integrado com Ollama (opcional).

## Tecnologias

- **Frontend:** Vue 3, Vite, Vue Router, Axios e Tailwind CSS.
- **Backend:** Node.js, Express 5 e JavaScript (ES modules).
- **Base de dados:** PostgreSQL, com Prisma ORM.
- **Autenticação:** JSON Web Tokens e bcrypt.
- **IA opcional:** Ollama com o modelo `llama2`.

## Estrutura do repositório

```text
.
├── Backend/
│   ├── prisma/              # Schema e migrações da base de dados
│   └── src/
│       ├── controllers/     # Lógica das rotas
│       ├── middleware/      # Autenticação e middleware
│       ├── routes/          # Endpoints da API
│       ├── services/        # Integrações e serviços
│       └── uploads/         # Ficheiros enviados
└── Frontend/
    └── vue-project/         # Aplicação Vue/Vite
```

## Requisitos

- Node.js compatível com `^20.19.0 || >=22.12.0`.
- npm.
- PostgreSQL.
- (Opcional) Ollama instalado e em execução, com o modelo `llama2`, para usar o chat de IA.

## Configuração local

### 1. Clonar o repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd Project_manager
```

### 2. Configurar o backend

```bash
cd Backend
npm install
```

Crie `Backend/.env` com as credenciais da sua base de dados e segredos locais:

```env
DATABASE_URL="postgresql://UTILIZADOR:PASSWORD@localhost:5432/project_manager?schema=public"
ACCESS_SECRET="substituir-por-um-segredo-aleatorio"
REFRESH_SECRET="substituir-por-outro-segredo-aleatorio"
PORT=4000
NODE_ENV=development
```

Crie previamente a base de dados PostgreSQL `project_manager` (ou altere o nome na `DATABASE_URL`). Aplique as migrações e gere o Prisma Client:

```bash
npx prisma migrate dev
npx prisma generate
```

Inicie a API em modo de desenvolvimento:

```bash
npm run dev
```

A API fica disponível em `http://localhost:4000`. O endpoint raiz (`/`) devolve uma mensagem de confirmação.

### 3. Configurar o frontend

Numa segunda janela de terminal, a partir da raiz do repositório:

```bash
cd Frontend/vue-project
npm install
npm run dev
```

Abra o endereço apresentado pelo Vite, normalmente `http://localhost:5173`.

O frontend está configurado para comunicar com `http://localhost:4000/api/` e o backend permite, por omissão, pedidos com credenciais a partir de `http://localhost:5173`.

## IA com Ollama (opcional)

O serviço de IA comunica com o Ollama em `http://localhost:11434` e utiliza o modelo `llama2`. Instale e inicie o Ollama, e disponibilize esse modelo localmente. Sem o Ollama em execução, as restantes funcionalidades da aplicação podem ser utilizadas, mas o chat de IA não estará disponível.

## Scripts disponíveis

### Backend (`Backend/`)

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia a API com reinício automático através do Nodemon. |
| `npm start` | Inicia a API em modo normal. |

### Frontend (`Frontend/vue-project/`)

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite. |
| `npm run build` | Cria a versão de produção em `dist/`. |
| `npm run preview` | Pré-visualiza a versão de produção. |
| `npm run test:unit` | Executa os testes unitários com Vitest. |

## Notas de segurança

- Não publique o ficheiro `Backend/.env` nem credenciais ou segredos reais.
- Use segredos fortes e exclusivos para `ACCESS_SECRET` e `REFRESH_SECRET`.
- Os endereços do frontend e da API estão configurados localmente no código; ajuste CORS e a URL base do Axios antes de um deployment.
- Os anexos são guardados localmente em `Backend/src/uploads/`; configure armazenamento persistente e políticas de acesso adequadas para produção.

## Estado do projeto

Projeto em desenvolvimento. As funcionalidades e a configuração poderão mudar.

## Demo
### Login Page


![Login](docs/Images/01-Login.png)

### Dashboard

![Dashboard](docs/Images/02-Dashboard.png)

### Adicionar Projeto

![AddProject ](docs/Images/05-add_Project.png)

### Ver projetos proprios

![My Projects](docs/Images/04-My_Projects.png)

### Ver Todos os projetos

![All Projects](docs/Images/03-All_Projects.png)

### Informações do Projeto

![Info Project](docs/Images/06-Project_Info1.png)
![Info Project](docs/Images/07-Project_Info2.png)

### Adicionar Ficheiros ao Projeto

![File Projects](docs/Images/08-add_File_Project.png)

### Adicionar Tarefa

![Add Task](docs/Images/09-add_Task.png)

### Informaçoes de uma Tarefa

![Info Task](docs/Images/11-Task_info.png)

### Quadro Kaban

![Kaban](docs/Images/10-KabanBoard.png)
