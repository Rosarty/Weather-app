const fs = require('fs').promises;
const readline = require('readline');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function loadConfig(filename) {
    const data = await fs.readFile(filename, 'utf-8');
    return JSON.parse(data);
}

async function getDataFromApi(city, apiKey) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric&lang=ua`;
    const response = await fetch(url);
    if (response.status === 200) {
        return await response.json();
    } else {
        console.error('Помилка запиту:', response.status, response.statusText);
        return null;
    }
}

async function main() {
    const config = await loadConfig('config.json');
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    rl.question('Введіть місто для пошуку погоди: ', async (city) => {
        const data = await getDataFromApi(city, config.api_key);
        if (data) {
            console.log('Місто:', data.name);
            console.log('Погода:', data.weather[0].description);
            console.log('Температура:', data.main.temp, '°C');
            console.log('Вологість:', data.main.humidity, '%');
            console.log('Вітер:', data.wind.speed, 'м/с');
            await fs.writeFile('output.json', JSON.stringify(data, null, 2));
            console.log('Повна відповідь збережена у output.json');
        }
        rl.close();
    });
}

main();