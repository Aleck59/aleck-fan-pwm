# Aleck Fan PWM H2

Zigbee-контроллер 4-pin PWM вентилятора (25 кГц + тахометр RPM) с обновлением прошивки по Bluetooth на плате **ESP32-H2 Super Mini** (ESPHome).

Сделан на той же платформе и базе, что и [Aleck59/smart_osmos](https://github.com/Aleck59/smart_osmos) и `domofon-button`:
- **ESP32-H2 Super Mini** (`esp-idf`, `4MB` Flash);
- **Zigbee** ([Aleck59/zigbee_esphome](https://github.com/Aleck59/zigbee_esphome)) в обычной работе с раздельным запуском радио через перезагрузку (RTC-флаг);
- **BLE OTA** (`esphome/components/esp32_ble_ota`) + веб-прошивальщик [`web/index.html`](web/index.html) + поддержка интеграции Home Assistant **ESP32 BLE OTA** (`ha-esp32-ble-ota`).

## Состав проекта

```
esphome/
  fan-pwm-h2.yaml               ← основной конфиг (все пины, ШИМ и таймауты в substitutions)
  partitions.csv                ← OTA-разделы (app0/app1) + разделы Zigbee (zb_storage/zb_fct)
  components/esp32_ble_ota/     ← компонент BLE OTA (MIT)
  components/zigbee/            ← локальный компонент Zigbee с раздельным радио для BLE OTA
homed/fan_pwm.json              ← описание устройства для HOMEd Zigbee
z2m/fan_pwm_h2.js               ← внешний конвертер для Zigbee2MQTT
web/index.html                  ← прошивка по Web Bluetooth прямо из Chrome/Edge
docs/WIRING.md                  ← схема подключения 4-pin вентилятора
.github/workflows/firmware.yml  ← автосборка прошивки в GitHub Actions
.github/workflows/release.yml   ← публикация релизов (*.ota.bin / *.factory.bin) по тегу v*
```

## Zigbee Endpoints

| Endpoint | Назначение | Кластеры |
|----------|------------|----------|
| **1** | Датчики | `TEMPERATURE_MEASUREMENT` (`0x0402` — температура чипа), `ANALOG_INPUT` (`0x000C` / `0x0055` — обороты RPM) |
| **2** | Управление вентилятором | `ON_OFF` (`0x0006` — вкл/выкл), `LEVEL` (`0x0008` — скорость 0–255, линейный ШИМ без гамма-коррекции) |
| **3** | Сервисный режим BLE OTA | `ON_OFF` (`0x0006` — включение перезагружает плату в режим BLE OTA на 5 минут) |

## Первая прошивка и обновления

1. **Первый раз** — прошейте `firmware.factory.bin` по USB (нужно один раз, чтобы записать `partitions.csv`):
   ```bash
   esphome compile esphome/fan-pwm-h2.yaml
   esphome upload esphome/fan-pwm-h2.yaml
   ```
   *(Требуется ESPHome `>= 2026.6.0`, либо соберите через GitHub Actions `firmware.yml` / `release.yml`.)*
2. **Дальнейшие обновления по Bluetooth** (через **Home Assistant `ha-esp32-ble-ota`** или [`web/index.html`](web/index.html)):
   - Переведите устройство в режим BLE OTA удалённо — включите переключатель на **endpoint 3** в Home Assistant / HOMEd (светодиод на плате начнёт мигать синим).
   - Прошейте `fan-pwm-h2.ota.bin` (имя устройства `FAN PWM`, пароль по умолчанию `OeN12345`).
   - Если прошивку не начать за 5 минут, контроллер сам перезагрузится обратно в Zigbee.
