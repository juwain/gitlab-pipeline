# GitLab Pipeline CLI

CLI-инструмент для запуска GitLab пайплайнов из консоли одной командой.

## Установка

```bash
cd /work/gitlab-pipeline
npm install
npm run build
npm link
```

## Конфигурация

Создайте файл `~/.gitlab-pipeline.yaml`:

```yaml
gitlab_url: https://your.gitlab.instance.address
token: glpat-xxxxx  # Personal Access Token с api scope

# Проекты (опционально)
projects:
  project-1: 123
  project-2: 456

# Проект по умолчанию (опционально)
default_project: 123
```

### Получение токена

1. GitLab → Settings → Access Tokens
2. Создайте токен с scope `api`
3. Добавьте токен в конфиг

## Использование

### Базовый запуск

```bash
gitlab-pipeline --tag v1.2.3 --var NAMESPACE=such-namespace
```

### С несколькими переменными

```bash
gitlab-pipeline --tag v1.2.3 \
  --var ENV_NAME=env-value \
  --var NAMESPACE=such-namespace
```

### С указанием проекта

```bash
# По ID
gitlab-pipeline --project 123 --tag v1.2.3 --var NAMESPACE=such-namespace

# По имени из конфига
gitlab-pipeline --project project-1 --tag v1.2.3 --var NAMESPACE=such-namespace
```

### Dry-run (без запуска)

```bash
gitlab-pipeline --tag v1.2.3 --var NAMESPACE=such-namespace --dry-run
```

## Опции

| Опция | Описание |
|-------|----------|
| `-t, --tag <tag>` | Git тег или ветка (обязательно) |
| `-p, --project <project>` | ID проекта или имя из конфига |
| `-v, --var <variables...>` | Переменные в формате KEY=VALUE |
| `-d, --dry-run` | Показать что будет сделано без запуска |

## Примеры

```bash
# Деплой project-1
gitlab-pipeline --tag v1.0.0 --var NAMESPACE=such-namespace

# Деплой в test environment
gitlab-pipeline --project project-1 --tag develop --var ENV_NAME=test

# С проверкой перед запуском
gitlab-pipeline --tag v1.0.0 --var NAMESPACE=such-namespace --dry-run
```
