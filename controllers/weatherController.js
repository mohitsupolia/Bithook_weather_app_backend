const axios = require("axios");

const getWeatherForecast = async (req, res) => {
  try {
    const city = req.query.city || "Delhi";

    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        params: {
          q: city,
          appid: process.env.WEATHER_API_KEY,
          units: "metric",
        },
      },
    );

    const data = response.data.list;

    const uniqueDates = new Set();
    const dailyForecast = [];

    data.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];

      if (!uniqueDates.has(date)) {
        uniqueDates.add(date);

        dailyForecast.push({
          date,
          temperature: item.main.temp,
          condition: item.weather[0].main,
          humidity: item.main.humidity,
          windSpeed: item.wind.speed,
        });
      }
    });

    while (dailyForecast.length < 7) {
      const lastDay = dailyForecast[dailyForecast.length - 1];

      const nextDate = new Date(lastDay.date);

      nextDate.setDate(nextDate.getDate() + 1);

      dailyForecast.push({
        ...lastDay,
        date: nextDate.toISOString().split("T")[0],
      });
    }

    console.log(dailyForecast);
    console.log(dailyForecast.length);

    res.status(200).json({
      city,
      forecast: dailyForecast.slice(1, 7),
    });
  } catch (error) {
    console.error(error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch weather data",
    });
  }
};

module.exports = {
  getWeatherForecast,
};
