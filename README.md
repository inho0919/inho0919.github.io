# Kapship 개발 노트

GitHub Pages와 Jekyll로 운영하는 한국어 기술 블로그입니다. 디자인은 `assets/site.css`, 블로그 제목과 소개는 `_config.yml`에서 바꿀 수 있습니다.

## 글 쓰기

1. `_posts/`에 실제 발행일과 영문 제목을 조합해 `YYYY-MM-DD-post-title.md` 파일을 만듭니다. `_drafts/`의 글 양식을 복사해도 됩니다.
2. 아래와 같이 제목과 한 줄 소개를 적고 본문은 Markdown으로 작성합니다.

   ```markdown
   ---
   section: tech-notes
   topic: Data Engineering
   subtopic: ETL / ELT
   title: "글 제목"
   description: "글에서 다룬 내용을 한 줄로 요약합니다."
   ---

   ## 소제목

   본문을 여기에 작성합니다.
   ```

3. `section`에는 `projects`, `tech-notes`, `ai-ax`, `interests` 중 하나를 입력합니다. `topic`과 `subtopic`은 `_data/blog_topics.yml`의 중분류와 소분류 이름을 그대로 사용합니다. 소분류를 생략한 글도 중분류와 대분류 전체 목록에서 읽을 수 있습니다. 분류를 모두 생략하면 Tech Notes에 표시합니다.

## 분류 주소 갱신

소분류는 `_data/published_subtopics.yml`에 주소를 올린 뒤 공개합니다. 목록이 `[]`이면 모든 소분류에 `자료 이관중입니다.` 안내가 표시됩니다. 예를 들어 Trackers를 열려면 `[]`를 아래 내용으로 바꾸고, 다음 소분류부터는 주소를 한 줄씩 추가합니다.

```yaml
- /tech-notes/adtech/trackers/
```

주소는 `category-pages/`의 해당 파일에 있는 `permalink` 값을 사용합니다. 공개 저장소에 올린 원본 파일은 GitHub에서 볼 수 있습니다.

중분류와 소분류를 추가하거나 이름을 바꾸면 `_data/blog_topics.yml`을 수정한 뒤 저장소 루트에서 아래 명령을 실행합니다. 첫 명령은 최초 한 번만 실행합니다.

```sh
npm install --prefix _scripts --no-save --package-lock=false js-yaml@4
node _scripts/category-pages.cjs
```

`category-pages/`에 생성된 파일을 분류 변경과 함께 커밋합니다. GitHub Pages가 이 파일을 읽어 `/tech-notes/adtech/trackers/` 같은 주소를 빌드합니다. 기존 분류에 글을 추가할 때는 글만 커밋하면 됩니다.

## 로컬 미리보기

Ruby와 Bundler가 설치된 환경에서 저장소 루트에서 실행합니다.

```sh
bundle install
bundle exec jekyll serve
```

브라우저에서 `http://localhost:4000`을 엽니다. 초안까지 확인하려면 `bundle exec jekyll serve --drafts`를 사용합니다.

## 배포

`inho0919/inho0919.github.io` 저장소의 `main` 브랜치 루트에 파일을 올립니다. **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 선택하고, `main`과 `/(root)`를 저장합니다. 빌드가 성공하면 `https://inho0919.github.io/`에 게시됩니다.
