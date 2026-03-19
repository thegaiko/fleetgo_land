# FleetGo React Landing

Современная React-версия лендинга FleetGo.

## Запуск локально

### 1. Запустить PHP (API, ассеты)

В **первом** терминале, из корня проекта fleetgo (родительская папка react-app):

```bash
cd "/Users/thegaiko/Coding /fleetgo"
php -S localhost:8000
```

### 2. Запустить React

Во **втором** терминале:

```bash
cd react-app
npm run dev
```

Откройте **http://localhost:5173**

### Ассеты (ico, video)

Скопируйте папку `ico` и файл `vid_dev.mp4` из оригинального проекта в `fleetgo/` (рядом с index.php), чтобы они были доступны через PHP-сервер. Прокси Vite перенаправит запросы к ним.

## Переключение языков

- RU: http://localhost:5173?lang=ru
- AM: http://localhost:5173?lang=am  
- EN: http://localhost:5173?lang=en

## Production build

```bash
cd react-app
npm run build
```

Файлы появятся в `dist/`. Для деплоя настройте сервер:
- Раздавать статику из `dist/`
- Проксировать `/api/*` на PHP
- Проксировать `/dashboard_api.php` на PHP
