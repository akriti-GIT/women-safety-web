export function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function findNearestStation(lat, lng, stations) {
  if (!stations?.length) return null
  let best = stations[0]
  let bestD = Infinity
  for (const s of stations) {
    const d = distanceKm(lat, lng, s.latitude, s.longitude)
    if (d < bestD) {
      bestD = d
      best = s
    }
  }
  return { station: best, distanceKm: bestD }
}
