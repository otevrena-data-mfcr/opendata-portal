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

COPY nginx.conf /etc/nginx/nginx.conf