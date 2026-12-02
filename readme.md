# IT Resource Manager

API REST para gestão de ativos de TI: empresas cadastram seus colaboradores e controlam
os equipamentos (notebooks, monitores, periféricos) atribuídos a cada um.

> 🚧 **Em desenvolvimento.** O módulo de Empresas está completo; Pessoas e Equipamentos estão em andamento.
> Veja o [status das rotas](#-status-das-rotas).

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)

## 📋 Levantamento de requisitos

O projeto começou pelo [levantamento de requisitos](docs/levantamento_requisitos_v1.md),
com modelo de dados, rotas e requisitos funcionais numerados (RF-01.1, RF-01.2…).

![Modelo de dados](docs/uml_db.png)

**Regras de negócio principais:**
- Toda pessoa pertence obrigatoriamente a uma empresa.
- Uma empresa com pessoas vinculadas não pode ser excluída.
- Um equipamento pode ficar sem responsável; se a pessoa for removida, ele volta a ficar sem dono.
- CNPJ, e-mail e número de série são únicos.

## ✨ Destaques técnicos

- **Validação de CNPJ**, incluindo o novo formato alfanumérico.
- **Middleware global de erros** com a classe `ApiError`: os controllers só lançam o erro, e a resposta é padronizada num lugar só.
- **Erros do PostgreSQL traduzidos para HTTP**: violação de unicidade (`23505`) vira `409 Conflict`, com mensagem específica por campo.
- **Integridade garantida no banco**: tipos `ENUM` para status, tipo de equipamento e UF; chaves estrangeiras com `RESTRICT` e `SET NULL`.
- **Consultas parametrizadas** (`$1, $2…`) em todas as queries, sem concatenação de SQL.

## 🚀 Como rodar

**Pré-requisitos:** Node.js 20.6+, Yarn 4 (via `corepack enable`) e PostgreSQL 13+.

```bash
# 1. Clone e instale as dependências
git clone https://github.com/rhuan-kowic/it-resource-manager.git
cd it-resource-manager/backend
yarn install

# 2. Crie o banco e rode o schema
createdb it_resource_manager
psql -d it_resource_manager -f database/schema_v1.sql

# 3. Configure as variáveis de ambiente
cp .env.example .env   # depois edite com os seus dados

# 4. Suba a API
yarn start
```

Variáveis do `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_NAME=it_resource_manager
```

## 📡 Status das rotas

| Método | Rota | Status |
|---|---|---|
| `GET` | `/enterprises` | ✅ |
| `GET` | `/enterprises/:id` | ✅ |
| `POST` | `/enterprises` | ✅ |
| `PUT` | `/enterprises/:id` | ✅ |
| `DELETE` | `/enterprises/:id` | ✅ |
| `GET` | `/people` | ✅ |
| `GET` | `/people/:id` | ✅ |
| `POST` / `PUT` / `DELETE` | `/people` | 🚧 |
| `GET` / `POST` / `PUT` / `DELETE` | `/equipments` | 🚧 |
| `GET` | `/equipments?status=available` | 🚧 |

### Exemplo: cadastrar uma empresa

```bash
curl -X POST http://localhost:3000/enterprises \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Empresa Exemplo LTDA",
    "cnpj": "11.222.333/0001-81",
    "cep": "37200-000",
    "street": "Rua das Flores",
    "number": "100",
    "neighborhood": "Centro",
    "city": "Lavras",
    "state": "MG"
  }'
```

Resposta `201 Created` com a empresa cadastrada. Enviar o mesmo CNPJ de novo retorna:

```json
{ "error": "CNPJ já cadastrado no sistema, informe outro CNPJ." }
```

### Códigos de resposta

| Código | Quando |
|---|---|
| `200` / `201` / `204` | Sucesso (consulta, criação, exclusão) |
| `400` | Dados inválidos (CNPJ, UUID, campos obrigatórios) |
| `404` | Recurso não encontrado |
| `409` | Conflito: CNPJ, e-mail ou número de série já cadastrado |
| `500` | Erro interno |

## 🗺️ Próximos passos

- [ ] CRUD completo de Pessoas
- [ ] CRUD de Equipamentos com filtro por status
- [ ] Páginas estáticas com CSS em BEM
- [ ] `docker-compose` para subir API e banco com um comando
- [ ] Testes automatizados
- [ ] Deploy

## 👤 Autor

**Rhuan Kowic Santos** · [LinkedIn](https://www.linkedin.com/in/rhuan-kowic-santos/) · [GitHub](https://github.com/rhuan-kowic)

Licença: GPL-3.0