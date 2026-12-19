---
title: "여러 페이지에 걸쳐 있는 상품 수집하기"
description: "마케터가 문구류 전체 상품을 뽑아 달라고 해서 작업했다. 근데 엑셀 파일을 열어 보니 줄노트만 두 개 들어가 있다."
date: "2026-12-19 01:18:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 8
diagram:
  src: /assets/images/scraping/scraping-static-08-pagination.svg
  alt: "첫 페이지의 줄노트 두 개와 다음 페이지의 볼펜 두 개를 합쳐 총 네 개를 수집한다."
  notes:
    - label: "다음 페이지"
      text: "첫 페이지에서 다음 링크를 찾아 두 번째 목록으로 넘어간다."
    - label: "마지막 페이지"
      text: "두 번째 목록에 볼펜 두 개가 있어도 다음 링크가 없으면 여기서 끝난다."
---

일단 전달받은 URL로 들어가 봤다. 파란 줄노트하고 검은 줄노트 두 개가 나온다. 상품명도 맞고 가격도 맞다. 근데 하단에 다음 버튼이 하나 있다. 눌러 보니 빨간 볼펜하고 파란 볼펜이 나온다.

앞에서 만든 소스에 이 URL을 넣고 돌리면 줄노트 두 개만 나온다. 다음 버튼까지는 HTML에 들어 있는데 해당 버튼을 눌렀을 때 나오는 상품들은 두 번째 페이지에 있기 때문이다.

## 두 번째 페이지 주소는 어떻게 알까?

Kapship 문구점 실습 파일 중 `list.html`을 열어 하단을 보면 아래와 같이 되어 있다.

```html
<a rel="next" href="/list-2.html">다음</a>
```

`href`에 들어 있는 게 다음 페이지 주소다. 근데 처음에 요청한 주소는 `/list.html`이었고 두 번째 주소가 `/list-2.html`이다. 그럼 세 번째는 `/list-3.html`일까?

이 문구점은 두 번째 페이지가 끝이다. 일단 두 번째 페이지를 받아 와서 거기에도 다음 페이지로 이동하는 링크가 있는지 보면 된다. 이때는 상품 상세 페이지로 이동하는 링크도 같이 있기 때문에 `a` 태그 중에 `rel` 값으로 `next`가 들어 있는 것만 가져왔다.

{% include tech-diagram.html diagram=page.diagram %}

## 다음 페이지가 있는 동안만 돌려 보자

앞에서 상품명하고 판매가 등을 가져오는 부분은 설명했으니 이번엔 어느 페이지에서 어떤 상품을 가져왔는지 확인할 수 있게 상품 ID만 출력해 봤다.

```python
from urllib.parse import urljoin, urlsplit

import requests
from bs4 import BeautifulSoup

url = "http://127.0.0.1:8000/list.html"
seen = set()
ids = []

while url:
    if url in seen or len(seen) >= 10:
        raise ValueError("페이지 주소나 마지막 페이지 확인 필요")
    seen.add(url)

    res = requests.get(url, timeout=5, allow_redirects=False)
    if res.status_code != 200:
        raise ValueError(f"목록 응답 확인 필요 {res.status_code}")
    soup = BeautifulSoup(res.content, "html.parser", from_encoding="utf-8")
    pageIds = [li["data-id"] for li in soup.select("#products .product")]
    print(urlsplit(url).path, pageIds)
    ids.extend(pageIds)

    link = soup.select_one('a[rel~="next"]')
    if link is None:
        break
    url = urljoin(url, link["href"])
    if not url.startswith("http://127.0.0.1:8000/"):
        raise ValueError("실습용 주소 확인 필요")

print(len(ids), len(set(ids)))
```

처음에 `url`에 들어 있는 값은 첫 페이지 주소다. 한 번 돌고 나면 이 값이 두 번째 페이지 주소로 바뀐다. 두 번째 페이지에는 다음 링크가 없어 `break`에서 빠져나온다. 맨 마지막엔 전체 건수하고 중복된 ID를 제외한 건수가 각각 4로 찍힌다.

간혹가다 다음 버튼을 눌러도 같은 페이지가 나오는 경우가 있다. 위에서는 한 번 요청한 주소가 또 나오면 일단 중단하게 해 놨다. 10페이지까지만 돌게 한 것도 주소가 계속 바뀌는 경우를 감안해서 실습용으로 걸어 둔 제한이다.

## 네 건이 나왔으니 다 가져온 걸까?

만일 첫 페이지에 줄노트 두 개, 두 번째 페이지에 검은 줄노트하고 빨간 볼펜이 나왔다고 해 보자. 그래도 네 건이다. 근데 중복을 빼면 세 건이고 파란 볼펜이 없다.

이때 검은 줄노트 한 건을 지워 봤자 파란 볼펜이 생기진 않는다. 일단 페이지별로 찍어 놓은 상품 ID를 보고 두 번째 페이지 첫 상품이 왜 바뀌었는지 확인해 봐야 한다. 수집하는 동안 상품이 하나 추가돼서 목록이 한 칸씩 밀렸을 수도 있다.

반대로 요청한 게 페이지별 노출 순서라면 검은 줄노트는 첫 페이지 두 번째에도 나오고 다음 페이지 첫 번째에도 나온다. 이걸 임의로 하나 지워 버리면 마케터가 확인하려던 두 번째 페이지 첫 상품부터 달라진다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[HTML에서 다음 페이지를 표시하는 next](https://html.spec.whatwg.org/multipage/links.html#link-type-next)

[Python에서 기준 주소와 상대 주소 합치기](https://docs.python.org/ko/3/library/urllib.parse.html#urllib.parse.urljoin)
