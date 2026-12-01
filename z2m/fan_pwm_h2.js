// Внешний конвертер для Zigbee2MQTT (класть в config/zigbee2mqtt/external_converters/)
// Для ZHA этот файл не нужен — стандартные кластеры подхватываются автоматически.

import * as m from 'zigbee-herdsman-converters/lib/modernExtend';

export default {
    zigbeeModel: ['Fan PWM'],
    model: 'FAN-PWM-H2',
    vendor: 'Aleck59',
    description: 'Zigbee-контроллер 4-pin PWM вентилятора на ESP32-H2 с BLE OTA',
    extend: [
        m.deviceEndpoints({
            endpoints: {
                sensors: 1,
                fan: 2,
                ble_ota: 3,
            },
        }),
        m.temperature({
            endpointNames: ['sensors'],
        }),
        m.numeric({
            name: 'fan_rpm',
            cluster: 'genAnalogInput',
            attribute: 'presentValue',
            endpointNames: ['sensors'],
            unit: 'RPM',
            precision: 0,
            description: 'Скорость вращения вентилятора (тахометр)',
            access: 'STATE_GET',
        }),
        m.light({
            endpointNames: ['fan'],
            effect: false,
            powerOnBehavior: false,
            configureReporting: true,
        }),
        m.onOff({
            endpointNames: ['ble_ota'],
            powerOnBehavior: false,
            description: 'Перезагрузить устройство в режим обновления по Bluetooth (BLE OTA)',
        }),
    ],
};
