---
title: "Meta 카탈로그와 상품 피드"
description: "파란 줄노트만 행사 광고에 넣으려면 피드에서 검은 줄노트를 빼 줘야 할까?"
date: "2026-12-19 00:08:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Feeds
series_order: 8
diagram:
  src: /assets/images/feeds/feeds-08-meta-catalog.svg
  alt: "카탈로그에 두 상품을 유지하고 개학행사 세트에는 파란 줄노트만 넣는다."
  notes:
    - label: "전체 상품"
      text: "기존 광고에서는 여전히 두 색상을 다 쓸 수 있다."
    - label: "행사 상품"
      text: "행사 광고에 쓸 상품 세트에만 필터를 걸었다."
---

마케터한테 개학 행사 상품만 추려서 메타 피드를 하나 더 만들어 달라는 요청이 왔다고 하자. 일단 기존 피드를 어디에 쓰고 있는지부터 물어본다.

Kapship은 평소에 파란 줄노트랑 검은 줄노트 둘 다 광고를 진행한다. 개학 행사에만 검은색이 빠지는데 이걸 피드에서 빼 버리면 기존 광고에도 영향이 갈 수 있다.

## 피드 하나로 상품을 따로 구분하는 방법

메타 커머스 관리자에 피드 URL을 등록해 두면 메타에서 해당 파일을 읽어 가고, 가져온 상품들은 카탈로그에서 확인할 수 있다. 이 카탈로그에 들어 있는 상품 중 일부를 따로 묶어 놓은 게 상품 세트다.

파란 줄노트만 직접 선택해서 세트를 만들어도 된다. 근데 행사 상품이 많고 매번 바뀌면 일일이 찾아서 넣었다 뺐다 하기가 번거롭다. 이럴 때 피드에 행사 여부를 구분할 값을 하나 넣어 준다.

| id | title | custom_label_0 |
| --- | --- | --- |
| NOTE-BLUE-01 | 파란 줄노트 | 개학행사 |
| NOTE-BLACK-01 | 검은 줄노트 | 일반 |

메타 피드에서 컬럼 세 개만 가져왔다. 앞에서 구글에 등록한 보조 피드는 메타에 연동되지 않으므로 행사 목록을 가지고 메타 쪽 파일도 가공해 줘야 한다. `custom_label_0`은 비어 있던 컬럼이다. 이미 다른 분류값이 들어가 있으면 덮어쓰기 전에 용도부터 확인해야 한다.

{% include tech-diagram.html diagram=page.diagram %}

`custom_label_0` 값이 `개학행사`인 상품만 들어오게 세트를 만들고 행사 광고에 지정한다. 나중에 검은색도 포함되면 검은색 행의 값도 `개학행사`로 변경한다. 메타에서 파일을 다시 읽어 간 뒤 세트에 두 상품이 다 들어왔는지 확인하면 된다.

## 카탈로그에는 있는데 상품 세트에는 없다고 하면

피드에서 파란 줄노트를 찾아보니 `개학행사`로 잘 들어가 있다. 커머스 관리자에서도 같은 상품을 검색해 본다.

카탈로그에 아직 `일반`으로 돼 있으면 마지막으로 가져간 파일이 언제 건지 확인한다. 카탈로그에도 `개학행사`로 들어가 있다면 세트에 걸어 놓은 필터를 확인한다. 피드에는 `개학행사`로 넣고 필터에는 `개학 행사`로 띄어 썼는지도 같이 본다.

## 픽셀은 어디에 연결하나

상품 세트를 두 개 만들었다고 픽셀까지 두 개 설치할 필요는 없다. 해당 카탈로그에 쇼핑몰에서 사용 중인 픽셀이 이벤트 소스로 연결돼 있는지 확인하면 된다.

Kapship은 색상별로 상품을 등록했다. 파란 줄노트 상세 페이지에서 `ViewContent` 이벤트가 발생했을 때 `content_type`을 `product`로 보낸다면 `content_ids`에 들어갈 값은 `["NOTE-BLUE-01"]`이다. 여기에는 행사명이나 상품 세트 이름이 들어갈 일이 없다.

## 참고 문서

[메타 커머스 관리자에서 상품 세트 관리하기](https://business.secure.facebook.com/business/shopping/blog/How-to-use-and-navigate-tools-in-Commerce-Manager)

[메타 상품 세트 필터에 사용하는 속성](https://developers.facebook.com/docs/graph-api/changelog/non-versioned-changes/mar-3-2022?locale=ko_KR)

[메타 픽셀에서 상품 조회 이벤트 보내기](https://developers.facebook.com/docs/facebook-business-extension/fbe/guides/pixel-events)
