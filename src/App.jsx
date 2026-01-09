import { useState, useRef, useEffect } from 'react'
import { Upload, Eye, EyeOff, Info, Download, Trash2, X } from 'lucide-react'
import Papa from 'papaparse'

// Color palette untuk layers
const COLORS = [
  '#3388ff', '#ff3333', '#33ff33', '#ff33ff', '#ffff33', '#33ffff', '#ff8833'
]

function App() {
  const [layers, setLayers] = useState([])
  const [selectedLayer, setSelectedLayer] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [infoPanelOpen, setInfoPanelOpen] = useState(false)
  
  const mapRef = useRef(null)
  const mapInstance = useRef(null)
  const layerGroups = useRef({})

  // Load Leaflet CSS dan JS via CDN
  useEffect(() => {
    // Load CSS
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.css'
    document.head.appendChild(link)

    // Load JS
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/leaflet.js'
    script.onload = () => {
      // Fix Leaflet icon paths
      delete window.L.Icon.Default.prototype._getIconUrl
      window.L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      })

      // Initialize map
      if (mapRef.current && !mapInstance.current) {
        mapInstance.current = window.L.map(mapRef.current).setView([-2.5489, 118.0149], 5)
        
        window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19
        }).addTo(mapInstance.current)
      }
    }
    document.body.appendChild(script)

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [])

  // Helper: Generate color berdasarkan index
  const generateColor = (index) => {
    return COLORS[index % COLORS.length]
  }

  // Helper: Get feature count
  const getFeatureCount = (layer) => {
    if (layer.type === 'GEOJSON') {
      if (layer.data.type === 'FeatureCollection') {
        return layer.data.features.length
      } else if (layer.data.type === 'Feature') {
        return 1
      }
      return 0
    } else if (layer.type === 'CSV') {
      return layer.data.length
    }
    return 0
  }

  // Helper: Add GeoJSON to map
  const addGeoJSONToMap = (layer) => {
    if (!mapInstance.current || !window.L) return

    const layerGroup = window.L.geoJSON(layer.data, {
      style: {
        color: layer.color,
        weight: 3,
        fillOpacity: 0.3
      },
      onEachFeature: (feature, layer) => {
        if (feature.properties) {
          const props = Object.entries(feature.properties)
            .map(([key, value]) => `<tr><td><strong>${key}</strong></td><td>${value}</td></tr>`)
            .join('')
          
          layer.bindPopup(`
            <div style="max-width: 300px;">
              <table style="width: 100%; border-collapse: collapse;">
                ${props}
              </table>
            </div>
          `)
        }
      }
    })

    layerGroups.current[layer.id] = layerGroup
    
    if (layer.visible) {
      layerGroup.addTo(mapInstance.current)
    }

    setTimeout(() => {
      fitMapToBounds()
    }, 100)
  }

  // Helper: Add CSV to map
  const addCSVToMap = (layer) => {
    if (!mapInstance.current || !window.L) return

    const layerGroup = window.L.layerGroup()
    
    layer.data.forEach((point) => {
      const marker = window.L.marker([point.lat, point.lng])
      
      if (point.properties && Object.keys(point.properties).length > 0) {
        const props = Object.entries(point.properties)
          .map(([key, value]) => `<tr><td><strong>${key}</strong></td><td>${value}</td></tr>`)
          .join('')
        
        marker.bindPopup(`
          <div style="max-width: 300px;">
            <table style="width: 100%; border-collapse: collapse;">
              ${props}
            </table>
          </div>
        `)
      } else {
        marker.bindPopup(`<div>Lat: ${point.lat}, Lng: ${point.lng}</div>`)
      }
      
      layerGroup.addLayer(marker)
    })

    layerGroups.current[layer.id] = layerGroup
    
    if (layer.visible) {
      layerGroup.addTo(mapInstance.current)
    }

    setTimeout(() => {
      fitMapToBounds()
    }, 100)
  }

  // Helper: Fit map to bounds
  const fitMapToBounds = () => {
    if (!mapInstance.current || !window.L) return

    const bounds = []
    
    Object.entries(layerGroups.current).forEach(([id, layerGroup]) => {
      const layer = layers.find(l => l.id === id)
      if (layer && layer.visible) {
        try {
          const groupBounds = layerGroup.getBounds()
          if (groupBounds.isValid()) {
            bounds.push(groupBounds)
          }
        } catch (e) {
          console.error('Error getting bounds:', e)
        }
      }
    })

    if (bounds.length > 0) {
      const allBounds = window.L.latLngBounds(bounds)
      if (allBounds.isValid()) {
        mapInstance.current.fitBounds(allBounds, { padding: [50, 50] })
      }
    }
  }

  // Helper: Toggle layer visibility
  const toggleLayerVisibility = (id) => {
    setLayers(prevLayers => {
      const updated = prevLayers.map(layer => {
        if (layer.id === id) {
          const newVisible = !layer.visible
          
          if (layerGroups.current[id]) {
            if (newVisible) {
              layerGroups.current[id].addTo(mapInstance.current)
            } else {
              mapInstance.current.removeLayer(layerGroups.current[id])
            }
          }
          
          return { ...layer, visible: newVisible }
        }
        return layer
      })
      
      setTimeout(() => {
        fitMapToBounds()
      }, 100)
      
      return updated
    })
  }

  // Helper: Remove layer
  const removeLayer = (id) => {
    if (layerGroups.current[id]) {
      if (mapInstance.current) {
        mapInstance.current.removeLayer(layerGroups.current[id])
      }
      delete layerGroups.current[id]
    }
    
    setLayers(prevLayers => {
      const updated = prevLayers.filter(layer => layer.id !== id)
      
      setTimeout(() => {
        fitMapToBounds()
      }, 100)
      
      return updated
    })

    if (selectedLayer?.id === id) {
      setSelectedLayer(null)
      setInfoPanelOpen(false)
    }
  }

  // Helper: Export to GeoJSON
  const exportGeoJSON = (layer) => {
    let geojson

    if (layer.type === 'GEOJSON') {
      geojson = layer.data
    } else if (layer.type === 'CSV') {
      // Convert CSV points to GeoJSON FeatureCollection
      const features = layer.data.map(point => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [point.lng, point.lat]
        },
        properties: point.properties || {}
      }))

      geojson = {
        type: 'FeatureCollection',
        features
      }
    }

    const blob = new Blob([JSON.stringify(geojson, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${layer.name.replace(/\.[^/.]+$/, '')}.geojson`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  // Helper: Show info panel
  const showInfoPanel = (layer) => {
    setSelectedLayer(layer)
    setInfoPanelOpen(true)
  }

  // Handle file upload
  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files)
    
    if (files.length === 0) return

    setUploading(true)

    try {
      const newLayers = []

      for (const file of files) {
        const fileName = file.name
        const fileExtension = fileName.split('.').pop().toLowerCase()

        if (fileExtension === 'geojson' || fileExtension === 'json') {
          // Handle GeoJSON
          const text = await file.text()
          const data = JSON.parse(text)

          // Validate GeoJSON structure
          if (!data.type || (data.type !== 'FeatureCollection' && data.type !== 'Feature' && data.type !== 'GeometryCollection')) {
            alert(`File ${fileName} bukan format GeoJSON yang valid`)
            continue
          }

          const layer = {
            id: `layer-${Date.now()}-${Math.random()}`,
            name: fileName,
            type: 'GEOJSON',
            data: data,
            visible: true,
            color: generateColor(layers.length + newLayers.length)
          }

          newLayers.push(layer)

        } else if (fileExtension === 'csv') {
          try {
            // Handle CSV
            const text = await file.text()
            
            // Wrap Papa.parse in a Promise
            const csvLayer = await new Promise((resolve, reject) => {
              Papa.parse(text, {
                header: true,
                dynamicTyping: true,
                skipEmptyLines: true,
                complete: (results) => {
                  const rows = results.data
                  
                  if (rows.length === 0) {
                    reject(new Error(`File ${fileName} tidak memiliki data`))
                    return
                  }

                  // Auto-detect coordinate columns
                  const headers = Object.keys(rows[0])
                  let latCol = null
                  let lngCol = null

                  // Find latitude column
                  for (const header of headers) {
                    const lower = header.toLowerCase()
                    if (lower.includes('lat') || lower.includes('latitude') || lower === 'y') {
                      latCol = header
                      break
                    }
                  }

                  // Find longitude column
                  for (const header of headers) {
                    const lower = header.toLowerCase()
                    if (lower.includes('lon') || lower.includes('lng') || lower.includes('longitude') || lower === 'x') {
                      lngCol = header
                      break
                    }
                  }

                  if (!latCol || !lngCol) {
                    reject(new Error(`File ${fileName} tidak memiliki kolom koordinat yang valid (lat/latitude/y dan lon/lng/longitude/x)`))
                    return
                  }

                  // Filter valid coordinates
                  const points = rows
                    .filter(row => {
                      const lat = parseFloat(row[latCol])
                      const lng = parseFloat(row[lngCol])
                      return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180
                    })
                    .map(row => {
                      const lat = parseFloat(row[latCol])
                      const lng = parseFloat(row[lngCol])
                      const properties = { ...row }
                      delete properties[latCol]
                      delete properties[lngCol]

                      return {
                        lat,
                        lng,
                        properties
                      }
                    })

                  if (points.length === 0) {
                    reject(new Error(`File ${fileName} tidak memiliki koordinat yang valid`))
                    return
                  }

                  const layer = {
                    id: `layer-${Date.now()}-${Math.random()}`,
                    name: fileName,
                    type: 'CSV',
                    data: points,
                    visible: true,
                    color: generateColor(layers.length + newLayers.length),
                    latCol,
                    lngCol
                  }

                  resolve(layer)
                },
                error: (error) => {
                  reject(new Error(`Error parsing CSV file ${fileName}: ${error.message}`))
                }
              })
            })

            newLayers.push(csvLayer)
          } catch (csvError) {
            alert(csvError.message)
          }

        } else {
          alert(`Format file ${fileName} tidak didukung. Gunakan .geojson, .json, atau .csv`)
        }
      }

      if (newLayers.length > 0) {
        setLayers(prevLayers => {
          const updated = [...prevLayers, ...newLayers]
          
          // Add layers to map
          setTimeout(() => {
            newLayers.forEach(layer => {
              if (layer.type === 'GEOJSON') {
                addGeoJSONToMap(layer)
              } else if (layer.type === 'CSV') {
                addCSVToMap(layer)
              }
            })
          }, 100)
          
          return updated
        })
      }

    } catch (error) {
      console.error('Error processing files:', error)
      alert(`Error: ${error.message}`)
    } finally {
      setUploading(false)
      // Reset file input
      event.target.value = ''
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4 shadow-lg">
        <h1 className="text-2xl font-bold">Dashboard Sistem Informasi Geografis</h1>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 bg-white shadow-xl flex flex-col">
          {/* Upload Section */}
          <div className="p-4 border-b border-gray-200">
            <label className="block">
              <input
                type="file"
                accept=".geojson,.json,.csv"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <div className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg cursor-pointer transition-colors shadow-md">
                <Upload size={20} />
                <span className="font-medium">
                  {uploading ? 'Memproses...' : 'Upload File'}
                </span>
              </div>
            </label>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Format: GeoJSON, JSON, atau CSV
            </p>
          </div>

          {/* Layer Management */}
          <div className="flex-1 overflow-y-auto p-4">
            <h2 className="text-lg font-semibold mb-4 text-gray-700">Layer Management</h2>
            
            {layers.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Upload size={48} className="mx-auto mb-4 opacity-50" />
                <p className="text-sm">Belum ada layer</p>
                <p className="text-xs mt-1">Upload file untuk memulai</p>
              </div>
            ) : (
              <div className="space-y-3">
                {layers.map((layer) => (
                  <div
                    key={layer.id}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      selectedLayer?.id === layer.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3 mb-2">
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0 mt-1"
                        style={{ backgroundColor: layer.color }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-800 truncate">
                          {layer.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {layer.type} • {getFeatureCount(layer)} fitur
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1 mt-3">
                      <button
                        onClick={() => toggleLayerVisibility(layer.id)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                        title={layer.visible ? 'Sembunyikan' : 'Tampilkan'}
                      >
                        {layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button
                        onClick={() => showInfoPanel(layer)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                        title="Info"
                      >
                        <Info size={14} />
                      </button>
                      <button
                        onClick={() => exportGeoJSON(layer)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                        title="Export"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        onClick={() => removeLayer(layer.id)}
                        className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded transition-colors"
                        title="Hapus"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Map Area */}
        <main className="flex-1 relative">
          <div ref={mapRef} className="w-full h-full" />
          
          {/* Info Panel */}
          {infoPanelOpen && selectedLayer && (
            <div className="absolute top-4 right-4 bg-white rounded-lg shadow-xl p-4 z-[1000] max-w-sm border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800">Informasi Layer</h3>
                <button
                  onClick={() => {
                    setInfoPanelOpen(false)
                    setSelectedLayer(null)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Nama File:</span>
                  <p className="text-gray-800">{selectedLayer.name}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Tipe:</span>
                  <p className="text-gray-800">{selectedLayer.type}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Jumlah Fitur:</span>
                  <p className="text-gray-800">{getFeatureCount(selectedLayer)}</p>
                </div>
                {selectedLayer.type === 'CSV' && (
                  <>
                    <div>
                      <span className="font-medium text-gray-600">Kolom Latitude:</span>
                      <p className="text-gray-800">{selectedLayer.latCol}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Kolom Longitude:</span>
                      <p className="text-gray-800">{selectedLayer.lngCol}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App

