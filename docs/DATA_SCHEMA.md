# Схема данных KimyoLab

Справочники находятся в [src/data](../src/data), а типы описаны в [chemistry.ts](../src/types/chemistry.ts). Формулы и идентификаторы хранятся в ASCII. Русский текст записан кириллицей, узбекский — латиницей с прямым апострофом (`'`).

## LocalizedText

Этот объект используется в полях `name`, `note` и `test`, а в планируемом справочнике реакций — также в поле `description`.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `ru` | `string` | Русский текст | `"Водород"` |
| `uz` | `string` | Узбекский текст | `"Vodorod"` |

## elements.json

Массив из 118 записей `Element` в порядке атомных номеров.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `z` | `number` | Целый атомный номер | `1` |
| `symbol` | `string` | Химический символ элемента | `"H"` |
| `name` | `LocalizedText` | Название элемента | `{"ru":"Водород","uz":"Vodorod"}` |
| `mass` | `number` | Атомная масса в атомных единицах массы | `1.008` |
| `group` | `number \| null` | Номер группы от 1 до 18 или `null`, если группа не задана | `null` у `Ce` |
| `period` | `number` | Номер периода от 1 до 7 | `1` |
| `category` | `Element['category']` | Категория для таблицы Менделеева | `"nonmetal"` |
| `state` | `'solid' \| 'liquid' \| 'gas' \| 'unknown'` | Агрегатное состояние простого вещества или отметка, что оно неизвестно | `"gas"` |
| `color` | `string` | Цвет представления вещества в формате `#RRGGBB` | `"#ffffff"` |
| `oxidationStates` | `number[]` | Степени окисления из справочника | `[-1, 1]` |
| `electronegativity` | `number \| null` | Электроотрицательность по Полингу или `null`, если значение не задано | `2.2` у `H` |
| `formula` | `string` | Формула простого вещества | `"H2"` |

Допустимые категории `category` включают `alkali-metal`, `alkaline-earth-metal`, `transition-metal`, `post-transition-metal`, `metalloid`, `nonmetal`, `halogen`, `noble-gas`, `lanthanide`, `actinide` и `unknown`.

## compounds.json

Массив из 114 записей `Compound`.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `id` | `string` | Уникальный идентификатор из строчных латинских букв и цифр, начинается с буквы | `"hcl"` |
| `formula` | `string` | Формула вещества или обозначение индикатора | `"Ca(OH)2"`, `"Litmus"` |
| `name` | `LocalizedText` | Название вещества | `{"ru":"Соляная кислота","uz":"Xlorid kislota"}` |
| `class` | `Compound['class']` | Класс вещества в каталоге | `"acid"` |
| `ions` | `{ cation: string \| null, anion: string \| null }` | Пара ионов кислоты, основания, щёлочи или соли. Для остальных классов оба поля равны `null` | `{"cation":"H^+","anion":"Cl^-"}` |
| `ions.cation` | `string \| null` | Ключ катиона в `ions.json` | `"H^+"` |
| `ions.anion` | `string \| null` | Ключ аниона в `ions.json` | `"Cl^-"` |
| `state` | `'solid' \| 'liquid' \| 'gas' \| 'solution'` | Вид вещества в каталоге, включая раствор | `"solution"` |
| `color` | `string` | Цвет вещества в формате `#RRGGBB` | `"#e8f4ff"` |
| `tags` | `string[]` | Дополнительные метки вещества | `["school"]` |

Классы `class` включают `acid`, `base`, `alkali`, `salt`, `oxide-basic`, `oxide-acidic`, `oxide-amphoteric`, `oxide-neutral`, `indicator`, `water` и `other`.

## ions.json

Словарь из 49 записей `Ion`. Ключ записывается в формате `<formula>^<charge>`. После `^` указывают модуль заряда, затем знак `+` или `-`. Для модуля 1 цифру опускают. Например, `SO4^2-` имеет заряд −2, а `Na^+` — заряд +1.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `<formula>^<charge>` | `Ion` | Запись с данными иона по формуле и заряду | `"SO4^2-"` |
| `charge` | `number` | Целый заряд со знаком | `-2` |
| `kind` | `'cation' \| 'anion'` | Катион или анион | `"anion"` |
| `name` | `LocalizedText` | Название иона | `{"ru":"Сульфат-ион","uz":"Sulfat ioni"}` |
| `color` | `string \| null` | Цвет в формате `#RRGGBB` или `null` | `null` у `SO4^2-` |

## rules/activity.json

Объект `ActivitySeries` с рядом активности.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `series` | `string[]` | Символы в порядке убывания активности слева направо. `H` служит ориентиром для реакций с неокисляющими кислотами | `["Li", "K", "Ba", "Ca", "Na", …, "H", "Cu", …, "Au"]` |
| `reactsWithWater` | `string[]` | Металлы, отнесённые справочником к реагирующим с водой | `["Li", "K", "Ba", "Ca", "Na"]` |
| `note` | `LocalizedText` | Пояснение к ряду Бекетова и роли водорода | `note.ru` начинается с «В ряду Бекетова активность металлов уменьшается слева направо.» |

## rules/solubility.json

Объект с полем `entries`, содержащим 286 записей. Ключ `<cation>|<anion>` состоит из двух ключей `ions.json`, разделённых вертикальной чертой. Сначала идёт катион. Например, `Ba^2+|SO4^2-` указывает на пару ионов бария и сульфата.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `entries` | `Record<string, SolubilityEntry>` | Таблица пар ионов | `entries["Ba^2+\|SO4^2-"]` |
| `<cation>\|<anion>` | `SolubilityEntry` | Запись выбранной пары | `{"solubility":"insoluble","precipitateColor":"#ffffff"}` |
| `solubility` | `SolubilityEntry['solubility']` | Статус пары в таблице | `"insoluble"` |
| `precipitateColor` | `string \| null` | Цвет осадка в формате `#RRGGBB` или `null`, если цвет не задан | `"#ffffff"` |

Статусы `solubility` включают `soluble` (растворимо), `insoluble` (нерастворимо), `slightly` (малорастворимо), `decomposes` (соединение разлагается) и `none` (для пары отсутствует применимая характеристика растворимости).

## rules/gases.json

Словарь из 10 записей `GasInfo` по формуле газа.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `<formula>` | `GasInfo` | Запись газа по его формуле | `"H2"` |
| `name` | `LocalizedText` | Название газа | `{"ru":"Водород","uz":"Vodorod"}` |
| `color` | `string \| null` | Цвет в формате `#RRGGBB` или `null` для бесцветного газа | `"#a9b63a"` у `Cl2` |
| `smell` | `boolean` | Признак наличия запаха | `false` у `H2` |
| `bubbles` | `'low' \| 'medium' \| 'high'` | Уровень интенсивности пузырьков для визуализации | `"high"` у `H2` |
| `test` | `LocalizedText` | Описание характерного наблюдения в качественной пробе | `test.ru` для `CO2` содержит «Известковая вода мутнеет.» |

## rules/indicators.json

Словарь из четырёх записей `IndicatorInfo` по идентификатору индикатора из `compounds.json`.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `<compound.id>` | `IndicatorInfo` | Настройки цвета индикатора | `"phenolphthalein"` |
| `acid` | `string` | Цвет в кислой среде в формате `#RRGGBB` или `"none"` для прозрачного состояния | `"none"` у `phenolphthalein` |
| `neutral` | `string` | Цвет в нейтральной среде в том же формате | `"#8e44ad"` у `litmus` |
| `base` | `string` | Цвет в щелочной среде в том же формате | `"#e0218a"` у `phenolphthalein` |
| `transparentIn` | `('acid' \| 'neutral' \| 'base')[]` | Среды, для которых цвет равен `"none"` | `["acid", "neutral"]` у `phenolphthalein` |

## curated.json

Текущее содержимое — пустой массив `[]`. Движок проверяет совпадение идентификаторов реагентов без учёта порядка перед применением правил.

| Поле | Тип | Значение | Пример |
| --- | --- | --- | --- |
| `id` | `string` | Уникальный идентификатор реакции | `"hcl-naoh"` |
| `reactants` | `string[]` | Идентификаторы реагентов | `["hcl", "naoh"]` |
| `equation` | `string` | Готовое сбалансированное уравнение для показа | `"HCl + NaOH → NaCl + H2O"` |
| `products` | `string[]` | Формулы продуктов. Если поле опущено, формулы берутся из уравнения | `["NaCl", "H2O"]` |
| `type` | `ReactionType` | Код типа реакции | `"neutralization"` |
| `effects` | `(Effect \| string)[]` | Наблюдаемые эффекты | `[{"kind":"heat"}]` |
| `solutionColor` | `string \| null` | Необязательный цвет раствора | `"#e0218a"` |
| `description` | `LocalizedText` | Описание наблюдения на двух языках | `{"ru":"Образуется вода.","uz":"Suv hosil bo'ladi."}` |
| `verified` | `boolean` | Признак ручной проверки записи | `true` |
