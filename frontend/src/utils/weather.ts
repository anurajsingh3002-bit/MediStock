export interface WeatherSnapshot {
  temperatureC: number;
  weatherCode: number;
  label: string;
  icon: 'sun' | 'cloud' | 'rain' | 'storm' | 'snow' | 'fog';
  locationLabel: string;
  latitude: number;
  longitude: number;
  fetchedAt: string;
}

function describe(code: number): Pick<WeatherSnapshot, 'label' | 'icon'> {
  if (code === 0) return { label: 'Clear sky', icon: 'sun' };
  if ([1,2,3].includes(code)) return { label: code === 3 ? 'Overcast' : 'Partly cloudy', icon: 'cloud' };
  if ([45,48].includes(code)) return { label: 'Foggy', icon: 'fog' };
  if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return { label: 'Rain nearby', icon: 'rain' };
  if ([71,73,75,77,85,86].includes(code)) return { label: 'Snowy', icon: 'snow' };
  if ([95,96,99].includes(code)) return { label: 'Thunderstorm', icon: 'storm' };
  return { label: 'Mixed conditions', icon: 'cloud' };
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`Weather request failed (${response.status})`);
  return response.json() as Promise<T>;
}

export async function getAutoWeather(signal?: AbortSignal): Promise<WeatherSnapshot> {
  if (!navigator.geolocation) throw new Error('Location is not available in this browser.');
  const position = await new Promise<GeolocationPosition>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 });
  });
  const { latitude, longitude } = position.coords;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}&current=temperature_2m,weather_code&timezone=auto`;
  const data = await fetchJson<{ current: { temperature_2m: number; weather_code: number } }>(url, signal);
  const desc = describe(data.current.weather_code);
  return { temperatureC: data.current.temperature_2m, weatherCode: data.current.weather_code, ...desc, locationLabel: 'Auto-detected location', latitude, longitude, fetchedAt: new Date().toISOString() };
}

export function weatherTip(snapshot: WeatherSnapshot, now = new Date()): string {
  const t = snapshot.temperatureC;
  const hour = now.getHours();
  const timeAdvice = hour < 6 ? ' It is late night, so keep a glass of water nearby and rest well.' : hour < 12 ? ' This morning, start with water and a light, balanced meal.' : hour < 17 ? ' During the afternoon, take short hydration breaks.' : ' This evening, wind down with water and a balanced meal.';
  if (snapshot.icon === 'storm') return 'Stormy conditions are active. Stay indoors where possible and keep hydration handy.' + timeAdvice;
  if (snapshot.icon === 'rain') return (t >= 30 ? 'Warm and wet weather can feel draining. Keep water nearby and avoid unnecessary outdoor heat.' : 'Rainy weather can feel cooler than it looks. Stay dry and keep a light layer nearby.') + timeAdvice;
  if (snapshot.icon === 'snow') return 'Cold weather can dry the skin and airways. Keep warm, drink enough fluids and avoid sudden temperature changes.' + timeAdvice;
  if (snapshot.icon === 'fog') return 'Low-visibility weather is active. Take extra care while travelling and keep your medicines safely stored.' + timeAdvice;
  if (t >= 36) return 'Very hot weather: drink water regularly, limit midday heat and take breaks in a cool place.' + timeAdvice;
  if (t >= 30) return 'Warm weather: stay hydrated, prefer lighter meals and take short cool-down breaks.' + timeAdvice;
  if (t <= 12) return 'Cool weather: keep warm, stay hydrated and avoid abrupt temperature changes.' + timeAdvice;
  return 'Comfortable conditions: keep your normal hydration, meals and activity routine steady.' + timeAdvice;
}
