---
title: "몰로코 상품 피드에 없는 번호가 조회 기록에 남았다"
description: "몰로코에 전달할 상품 피드는 세 줄이고 앱에서 상품을 본 횟수는 여섯 번이다. 이 중 몇 번이나 피드에 있는 상품인지 확인해 달라고 하면 뭘 기준으로 세면 될까?"
date: "2026-12-19 18:01:00 +0900"
section: tech-notes
topic: MarTech
subtopic: Reports
series_order: 25
diagram:
  src: /assets/images/reports/reports-25-moloco-product-match.svg
  alt: "조회 여섯 번 중 네 번은 피드에서 같은 상품 번호를 찾았고 두 번은 03이라는 값이 일치하지 않았다."
  notes:
    - label: "상품 번호 기준"
      text: "확인할 값은 03 하나다."
    - label: "조회 횟수 기준"
      text: "같은 값이 두 번 들어왔다. 번호를 바꾸기 전에 어떤 상품에서 보낸 값인지 본다."
---

문구점 Kapship에서 몰로코 다이내믹 제품 광고(DPA)를 준비한다고 하자. 이번에는 광고비를 뽑는 대신 상품 정보가 제대로 연결되는지 확인할 작은 보고서를 만들어 보려고 한다.

## 앱에서는 파란 줄노트를 뭐라고 보내고 있을까

상품 피드에 파란 줄노트를 `NOTE-01`로 넣었다. 앱에서 누가 이 노트를 봤을 때 모바일 측정 도구(MMP)가 매체에 전달하는 이벤트 정보에도 상품 번호가 들어간다. 이렇게 측정 도구가 매체 쪽으로 정보를 보내 주는 걸 포스트백이라고 한다.

몰로코에서 안내하는 연동 조건을 보면 양쪽의 상품 ID가 일치해야 한다. 아래는 상품 하나를 볼 때마다 번호 하나씩 보낸다고 가정하고, 테스트용 조회 여섯 번을 상품 번호별로 묶어 본 거다.

| 앱에서 보낸 값 | 조회 횟수 | 같은 시점의 피드 |
| --- | ---: | --- |
| NOTE-01 | 3 | 있음 |
| NOTE-02 | 1 | 있음 |
| 03 | 2 | 없음 |

피드에 들어 있는 나머지 한 줄은 `NOTE-03`이다. 사람 눈에는 03이 이 상품인 것 같은데 문자열 그대로 비교하면 일치하지 않는다.

{% include tech-diagram.html diagram=page.diagram %}

## 상품이 몇 개 빠졌나, 조회가 몇 번 빠졌나

아래에서 첫 번째 줄은 피드에 있는 상품 번호고 두 번째 줄은 앱에서 순서대로 보낸 예시다. 사용자 정보 없이 두 목록만 가지고도 확인할 수 있다.

```python
feed = {"NOTE-01", "NOTE-02", "NOTE-03"}
views = ["NOTE-01", "03", "NOTE-02", "NOTE-01", "03", "NOTE-01"]

missing = [code for code in views if code not in feed]
print(sorted(set(missing)))
print(len(views) - len(missing), len(views))
```

첫 번째 결과는 `['03']`이고 두 번째는 `4 6`이다. 확인할 상품 번호는 하나고 그 번호 때문에 연결이 안 된 조회는 두 번이다. 이 수치는 여기서 만든 점검표의 결과다. 몰로코에서 집계한 광고 전환 수와는 관계가 없다.

## 일단 앞에 NOTE를 붙여 줄까

볼펜에도 `PEN-03`이 있으면 숫자만 보고 어느 쪽인지 알 수 없다. 우선 테스트한 상품 상세 화면에서 어떤 번호를 읽어 보내는지 확인한다. 앱에서 옵션 번호를 보냈는데 피드에는 대표 상품 번호만 들어가 있던 건지도 봐야 한다.

어제까지 팔던 상품이 오늘 피드에서 빠질 수도 있다. 그래서 과거 이벤트를 확인할 때는 가능하면 당시 전달한 피드를 기준으로 비교한다.

## 참고 문서

[몰로코 DPA의 포스트백과 상품 ID](https://help.moloco.com/hc/en-us/articles/1500004422002-Set-up-postback-for-Dynamic-Product-Ad-DPA)

[몰로코 상품 피드의 필수 항목](https://help.moloco.com/hc/en-us/articles/1500004299001-Integrate-product-feed-to-Dynamic-Product-Ad-DPA)
