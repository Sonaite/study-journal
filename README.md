
# Study Journal

Sistema web desenvolvido como Trabalho de Conclusão de Curso do Bacharelado em Sistemas de Informação do Instituto.

## Sobre o projeto

O Study Journal é uma aplicação web de apoio à organização e ao acompanhamento da rotina de estudos, reunindo recursos para planejamento, registro e consulta das atividades realizadas pelo estudante.

Seu desenvolvimento envolveu a definição de requisitos, a modelagem do sistema, a implementação das funcionalidades e a verificação de seu funcionamento.

## Tecnologias utilizadas

**Front-end**
- React
- JavaScript
- Vite
- Tailwind CSS

**Back-end**
- Java 21
- Spring Boot
- Spring Security
- Spring Data JPA
- Hibernate

**Banco de dados**
- MySQL

## Arquitetura

A aplicação utiliza uma arquitetura cliente-servidor, com separação entre front-end e back-end.

O front-end é responsável pela interface e interação com o usuário. O back-end disponibiliza uma API REST, organizada em camadas de controladores, serviços e repositórios.

## Funcionalidades

- Gerenciamento da conta e do perfil do usuário.
- Gerenciamento de metas, hábitos e disciplinas.
- Registro de sessões de estudo por cronômetro ou lançamento manual.
- Consulta ao histórico de estudos.
- Calendário de atividades.
- Painel de acompanhamento.
- Visualização de estatísticas.
- Gerenciamento de anotações.

## Organização do projeto

- `front-end/`: interface web desenvolvida com React.
- `back-end/`: API REST e lógica de negócio desenvolvidas com Spring Boot.
- `evidencias-testes/`: relatórios dos testes automatizados.

## Execução local

A aplicação é executada localmente e não está hospedada em produção.

### Pré-requisitos

- JDK 21.
- Node.js 20.19+ (série 20) ou 22.12+ e npm.
- MySQL.
- Maven Wrapper, disponível no projeto.

### Configuração do banco de dados

Com o MySQL em execução, configure as variáveis de ambiente necessárias:

| Variável | Descrição |
|---|---|
| `DB_URL` | URL de conexão com o banco de dados. Possui configuração local padrão. |
| `DB_USERNAME` | Usuário do MySQL. |
| `DB_PASSWORD` | Senha do MySQL. Configuração obrigatória. |

O usuário do banco deve possuir as permissões necessárias para acesso e criação do banco de dados, quando aplicável.

As credenciais devem ser configuradas no ambiente local, sem adicioná-las ao repositório.

### Executar o back-end

A partir da raiz do projeto:

```powershell
cd back-end\produtividade
.\mvnw.cmd spring-boot:run
```

### Executar o front-end

Em outro terminal, a partir da raiz do projeto:

```powershell
cd front-end
npm ci
npm run dev
```

A aplicação estará disponível em:

http://localhost:5173

## Testes automatizados

### Back-end

```powershell
cd back-end\produtividade
.\mvnw.cmd test
```

### Front-end

```powershell
cd front-end
npm ci
npm test -- --run
```

Os testes de integração do back-end utilizam H2 em memória ou em arquivo temporário, não necessitando de uma instância MySQL para sua execução.

### Resultados dos testes

Execução realizada em 04/12/2026:

| Ambiente | Testes | Aprovados |
|---|---:|---:|
| Back-end | 118 | 118 |
| Front-end | 26 | 26 |
| **Total** | **144** | **144** |

Não foram registradas falhas, erros ou testes ignorados.

Os relatórios estão disponíveis na pasta de [evidências dos testes automatizados](evidencias-testes/execucao-2026-12-04_09-25-42-080-publicacao/), com os caminhos locais anonimizados.

## Contexto acadêmico

**Curso:** Bacharelado em Sistemas de Informação.

**Título do trabalho:** Desenvolvimento de um sistema web de apoio à organização e ao acompanhamento da rotina de estudos.
## Demonstração do sistema

O vídeo apresenta as principais funcionalidades do sistema, com ajustes de velocidade e áudio para fins de demonstração.

[Assistir ao vídeo de demonstração](https://drive.google.com/file/d/1Y2MgsOUDtfVaTDkaZmLncq8GUfn4Z91z/view?usp=sharing)
