# Vite React Shadcn UI Template

Este é um template de projeto frontend moderno e escalável, construído com Vite, React, TypeScript e Shadcn UI. Ele segue as melhores práticas de desenvolvimento, incluindo gerenciamento de estado com Zustand, cache de dados com React Query e uma estrutura de componentes modular.

## Funcionalidades

-   **Desenvolvimento Rápido:** Utiliza Vite para um ambiente de desenvolvimento ágil e builds otimizados.
-   **Componentes Reutilizáveis:** Baseado em Shadcn UI para componentes de interface de usuário acessíveis e personalizáveis.
-   **Tipagem Segura:** Desenvolvido com TypeScript para maior robustez e menos erros em tempo de execução.
-   **Gerenciamento de Estado:** Zustand para um gerenciamento de estado global simples e eficiente.
-   **Cache de Dados:** React Query (TanStack Query) para gerenciamento de estado de servidor, cache e sincronização de dados.
-   **Roteamento:** React Router DOM para navegação declarativa.
-   **Estilização:** Tailwind CSS para utilitários de CSS e estilização rápida.
-   **Estrutura Modular:** Organização clara de pastas para componentes, hooks, serviços, stores e páginas.
-   **PWA Ready:** Configuração básica para Progressive Web App.
-   **Dockerizado:** Suporte a Docker para fácil implantação e ambiente consistente.

## Tecnologias Utilizadas

-   **Framework:** React (com Vite)
-   **Linguagem:** TypeScript
-   **UI Library:** Shadcn UI
-   **Estilização:** Tailwind CSS, PostCSS, Autoprefixer
-   **Gerenciamento de Estado:** Zustand
-   **Gerenciamento de Dados/Cache:** React Query (TanStack Query)
-   **Roteamento:** React Router DOM
-   **Requisições HTTP:** Axios
-   **Validação de Formulários:** React Hook Form, Zod
-   **Linting:** ESLint
-   **Outros:** Lucide React (ícones), Date-fns, Sonner (toasts), Vaul (drawers)

## Pré-requisitos

Certifique-se de ter as seguintes ferramentas instaladas em sua máquina:

-   [Node.js](https://nodejs.org/en/) (versão 18 ou superior)
-   [npm](https://www.npmjs.com/) (gerenciador de pacotes do Node.js) ou [Yarn](https://yarnpkg.com/)
-   [Docker](https://www.docker.com/get-started) (opcional, para ambiente dockerizado)

## Instalação

1.  Clone o repositório:
    ```bash
    git clone <URL_DO_SEU_REPOSITORIO>
    cd vite_react_shadcn_ts
    ```
2.  Instale as dependências:
    ```bash
    npm install
    # ou
    yarn install
    ```

## Configuração

Este projeto utiliza variáveis de ambiente para configurações sensíveis ou específicas do ambiente. Crie um arquivo `.env` na raiz do projeto, baseado no `.env.example`:

```
VITE_API_URL=http://localhost:3000/api
```

Substitua `http://localhost:3000/api` pela URL da sua API de backend.

## Scripts Disponíveis

No diretório do projeto, você pode executar:

-   `npm run dev`: Inicia o servidor de desenvolvimento.
-   `npm run build`: Compila o aplicativo para produção.
-   `npm run build:dev`: Compila o aplicativo para produção em modo de desenvolvimento.
-   `npm run build:prod`: Compila o aplicativo para produção em modo de produção.
-   `npm run lint`: Executa o ESLint para verificar problemas de código.
-   `npm run preview`: Serve a build de produção localmente.

### Comandos Docker

-   `npm run docker:build`: Constrói a imagem Docker do frontend.
-   `npm run docker:run`: Executa o contêiner Docker do frontend.
-   `npm run docker:test`: Testa se o contêiner está respondendo (ex: `curl http://localhost:8080/health`).
-   `npm run docker:clean`: Para e remove o contêiner Docker.
-   `npm run deploy:test`: Constrói a imagem e executa o contêiner para teste.
-   `npm run deploy:clean`: Limpa o ambiente Docker de teste.

## Estrutura do Projeto

```
.
├── public/                 # Arquivos estáticos
├── src/
│   ├── components/         # Componentes reutilizáveis (admin, shared, storefront, ui)
│   ├── hooks/              # Custom React Hooks
│   ├── lib/                # Utilitários e configurações (axios, logger, utils)
│   ├── pages/              # Páginas da aplicação
│   ├── services/           # Serviços de API
│   ├── stores/             # Stores Zustand
│   ├── types/              # Definições de tipos TypeScript
│   └── utils/              # Funções utilitárias
├── .env.example            # Exemplo de variáveis de ambiente
├── package.json            # Dependências e scripts
├── tailwind.config.ts      # Configuração do Tailwind CSS
├── tsconfig.json           # Configuração do TypeScript
└── vite.config.ts          # Configuração do Vite
```

## Contribuição

Sinta-se à vontade para contribuir, abrir issues ou sugerir melhorias.


