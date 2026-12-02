# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183

FROM dunglas/frankenphp:1-php8.3@sha256:041107fa408ffb44448707418216218974468f4081e6213979e3b730ccdedf43 AS base

RUN apt-get update && \
    apt-get install -y --no-install-recommends tzdata && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html

FROM node:24-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS assets

WORKDIR /usr/src/app

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci

COPY assets ./assets
COPY .env tsconfig.json webpack.config.mjs ./

RUN npm run build

FROM base AS development

RUN install-php-extensions zip ftp pdo_mysql redis intl xdebug bcmath excimer @composer && \
    mv "$PHP_INI_DIR/php.ini-development" "$PHP_INI_DIR/php.ini" && \
    echo "xdebug.mode=develop,debug" >> "$PHP_INI_DIR/conf.d/docker-php-ext-xdebug.ini" && \
    echo "xdebug.client_port=9003" >> "$PHP_INI_DIR/conf.d/docker-php-ext-xdebug.ini" && \
    echo "xdebug.log=/tmp/xdebug.log" >> "$PHP_INI_DIR/conf.d/docker-php-ext-xdebug.ini" && \
    echo "xdebug.start_with_request=yes" >> "$PHP_INI_DIR/conf.d/docker-php-ext-xdebug.ini" && \
    echo "xdebug.client_host=host.docker.internal" >> "$PHP_INI_DIR/conf.d/docker-php-ext-xdebug.ini"

COPY --from=ghcr.io/symfony-cli/symfony-cli:latest@sha256:b909812000a45095a511feb1ef7426466d1bc04be3cb9a37bd78bc380093f1a1 /usr/local/bin/symfony /usr/local/bin/symfony

FROM base AS production

RUN install-php-extensions \
        pdo_mysql \
        redis \
        intl \
        bcmath \
        excimer \
        opcache \
        zip \
        ftp \
    && setcap -r /usr/local/bin/frankenphp \
    && chown -R www-data:www-data /config/caddy /data/caddy

COPY --chown=www-data:www-data composer.json composer.lock ./

RUN --mount=type=bind,from=composer:2@sha256:5b2137f112f939a92788ceb5e55f54859d9dbf467a44037cf7760bdda949f365,source=/usr/bin/composer,target=/usr/local/bin/composer \
    --mount=type=cache,target=/tmp/composer-cache \
    COMPOSER_CACHE_DIR=/tmp/composer-cache composer install \
    --no-dev \
    --prefer-dist \
    --no-interaction \
    --no-progress \
    --optimize-autoloader \
    --no-scripts

COPY docker/configuration/Caddyfile /etc/frankenphp/Caddyfile
COPY --chown=www-data:www-data public ./public
COPY --from=assets --chown=www-data:www-data /usr/src/app/public/build ./public/build
COPY --chown=www-data:www-data .env ./
COPY --chown=www-data:www-data bin ./bin
COPY --chown=www-data:www-data config ./config
COPY --chown=www-data:www-data migrations ./migrations
COPY --chown=www-data:www-data src ./src
COPY --chown=www-data:www-data templates ./templates
COPY --chown=www-data:www-data translations ./translations

RUN --mount=type=bind,from=composer:2@sha256:5b2137f112f939a92788ceb5e55f54859d9dbf467a44037cf7760bdda949f365,source=/usr/bin/composer,target=/usr/local/bin/composer \
    composer dump-autoload --no-dev --classmap-authoritative && \
    composer dump-env prod && \
    composer run-script --no-dev post-install-cmd && \
    rm -rf var && \
    mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" && \
    printf '%s\n' \
      'expose_php = Off' \
      'post_max_size = 24M' \
      'upload_max_filesize = 20M' \
      'realpath_cache_ttl = 600' \
      'variables_order = "EGPCS"' \
      'date.timezone = "Europe/Paris"' \
      'session.name = __SECURE-PHPSESSID' \
      'session.use_strict_mode = 1' \
      'session.cookie_secure = 1' \
      'session.cookie_httponly = 1' \
      'session.cookie_samesite = Strict' \
      'opcache.validate_timestamps = 0' \
      'opcache.memory_consumption = 256' \
      'opcache.interned_strings_buffer = 16' \
      'opcache.max_accelerated_files = 20000' \
    > "$PHP_INI_DIR/conf.d/zz-custom.ini"

USER www-data
