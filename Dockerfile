# The catalog component (opendata-catalog repository), built from a pinned commit instead of an
# npm release. Update: the commit of the catalog's release (e.g. its master after a merge).
FROM node:24 as catalog
ARG CATALOG_REF=3f0e4234743ecdaebfa14178ff09741333aa4e01
WORKDIR /src
RUN curl -fsSL "https://codeload.github.com/otevrena-data-mfcr/opendata-catalog/tar.gz/${CATALOG_REF}" \
    | tar xz --strip-components=1
WORKDIR /src/catalog
# npm install, not npm ci: the catalog's package-lock.json is out of sync with its package.json
RUN npm install --no-audit --no-fund && npm run build
# One script for the page, as the catalog's gulpfile.js does (package/catalog.js)
RUN cat dist/runtime.js dist/polyfills.js dist/main.js > /catalog.js


# Připnutá verze: Gemfile.lock je z roku 2020 a nefunguje s Ruby 3.4 v jekyll/jekyll:latest
FROM jekyll/jekyll:4.2.0 as build

WORKDIR /srv/app
RUN chmod 777 .

COPY Gemfile Gemfile
RUN bundle install

COPY . .
RUN chmod 777 . -R
ENV JEKYLL_ENV=production
RUN jekyll build


FROM nginx:alpine

WORKDIR /srv

COPY --from=build /srv/app/_site .
COPY --from=catalog /catalog.js assets/catalog/catalog.js

COPY nginx.conf /etc/nginx/nginx.conf
