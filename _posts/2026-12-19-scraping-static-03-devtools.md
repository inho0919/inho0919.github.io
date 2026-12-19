---
title: "개발자 도구로 상품 정보 찾아보기"
description: "파란 줄노트 판매가가 어디에 들어 있는지 확인하려고 12,000원을 검색했더니 두 군데가 나온다."
date: "2026-12-19 01:23:00 +0900"
section: tech-notes
topic: MarTech
subtopic: "Scraping (Static)"
series_order: 3
diagram:
  src: /assets/images/scraping/scraping-static-03-devtools.svg
  alt: "개발자 도구에서 파란 줄노트의 원래 가격은 del에, 판매가는 strong.price에 들어 있는 것을 대조한다."
  notes:
    - label: "Elements"
      text: "화면에 보이는 판매가를 선택해 태그와 클래스 이름을 본다."
    - label: "Network"
      text: "문서 응답에서 같은 상품번호를 찾아 판매가도 들어 있는지 확인한다."
---

당연한 얘기긴 하다. 검은 줄노트도 12,000원이다. 그럼 둘 중에 어느 쪽이 파란 줄노트 가격인지 어떻게 알 수 있을까?

## 일단 가격 위에 마우스를 올려 보자

실습용 문구점의 `list.html`에서 파란 줄노트 밑에 있는 12,000원에 마우스 우클릭을 하고 검사를 누른다. 크롬 개발자 도구의 Elements 탭에서 해당 부분이 선택된다. 아래는 보기 편하게 중간 내용을 좀 뺐다.

```html
<li class="product" data-id="NOTE-BLUE-01">
  <a href="/products/NOTE-BLUE-01.html">
    <span class="name">파란 줄노트</span>
  </a>
  <del>15,000원</del>
  <strong class="price">12,000원</strong>
</li>
```

`strong` 태그에는 상품명이 없다. 위로 올라가서 이 태그를 감싸고 있는 `li`에 마우스를 대 보면 화면에서 파란 줄노트 영역이 통째로 표시된다. 상품번호는 이쪽에 붙어 있다.

바로 위에 `del` 태그가 하나 더 있는데 이건 화면에서 줄이 그어져 있는 15,000원이다. 혹시나 해서 검은 줄노트도 확인해 보니 얘는 이 태그 자체가 없다. 파란 줄노트 하나만 보고 가격이 두 번째에 있다고 생각했으면 검은 줄노트부터 안 맞는다.

{% include tech-diagram.html diagram=page.diagram %}

## Network 탭은 왜 또 확인하나

아까 Elements에서 확인한 건 지금 화면에 올라와 있는 내용이다. 파이썬으로 주소를 호출했을 때도 이 값을 받아 올 수 있는지 확인해 보자.

개발자 도구를 켜 놓은 상태에서 Network 탭을 누르고 페이지를 새로고침한다. 상단에서 Doc을 선택하고 목록에 있는 `list.html`을 클릭한다. 오른쪽 Response 탭에서 `NOTE-BLUE-01`을 찾으면 이번에도 15,000원하고 12,000원이 다 나온다.

만일 여기서 문구점 화면에는 상품이 있는데 Network 쪽에 아무것도 안 나온다고 하면 일단 새로고침부터 한번 해 보자. 페이지를 다 열어 놓고 나중에 개발자 도구를 켰으면 처음 요청했던 게 기록이 안 됐을 수 있다.

## 마케터가 보내 준 주소하고 내가 복사한 주소

파란 줄노트 하나만 가지고도 주소가 아래와 같이 나온다.

| 어디서 확인했나 | 주소의 뒷부분 |
| --- | --- |
| Network에서 선택한 문서 | `/list.html` |
| 파란 줄노트에 걸린 링크 | `/products/NOTE-BLUE-01.html` |
| 이미지의 `src` | `/images/NOTE-BLUE-01.svg` |

이미지 주소를 복사해서 새 탭에 넣으면 노트 사진만 크게 뜬다. 상품 가격을 가져오겠다고 저 주소를 호출하면 이미지 파일이 온다.

이번에 필요한 건 두 상품의 판매가다. 처음에 마케터한테 전달받은 목록 주소 하나에 두 상품번호도 있고 금액도 다 들어 있는 것까지 확인했다. 그럼 여기서 Network 탭의 Headers를 눌러 Request URL에 적힌 주소를 복사해 두면 된다.

## 참고 문서

[Kapship 문구점 실습 파일 받기 (ZIP)](/assets/downloads/Kapship-Scraping-Lab.zip)

[Chrome 개발자 도구로 화면의 요소 찾기](https://developer.chrome.com/docs/devtools/dom/)

[Chrome에서 요청 주소와 응답 내용 확인하기](https://developer.chrome.com/docs/devtools/network/)
