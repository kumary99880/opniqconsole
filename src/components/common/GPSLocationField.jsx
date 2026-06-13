import React, { useEffect, useRef, useState } from 'react';
import { setOptions, importLibrary } from '@googlemaps/js-api-loader';

const GPSLocationField = ({ 
  value, 
  onChange, 
  error, 
  placeholder = "Search for a location...",
  className = "",
  required = false 
}) => {
  const inputRef = useRef(null);
  const mapRef = useRef(null);
  const autocompleteRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [showMap, setShowMap] = useState(true);
  
  // Default location (India center)
  const defaultLocation = { lat: 20.5937, lng: 78.9629 };

  useEffect(() => {
    const initializeGoogleMaps = async () => {
      try {
        // Set the options for loading the API
        setOptions({
          key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE',
          version: 'weekly'
        });

        // Load the required libraries
        await importLibrary('maps');
        await importLibrary('places');
        setIsLoaded(true);
      } catch (error) {
        console.error('Error loading Google Maps:', error);
        setLoadError('Failed to load Google Maps. Please check your API key.');
      }
    };

    initializeGoogleMaps();
  }, []);

  // Initialize map when showMap becomes true and Google Maps is loaded
  useEffect(() => {
    if (isLoaded && showMap && mapRef.current && !mapInstanceRef.current) {
      initializeMap();
    }
  }, [isLoaded, showMap]);

  const initializeMap = () => {
    const initialLocation = value?.latitude && value?.longitude 
      ? { lat: value.latitude, lng: value.longitude }
      : defaultLocation;

    // Create map
    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      center: initialLocation,
      zoom: value?.latitude && value?.longitude ? 15 : 6,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    // Create draggable marker
    markerRef.current = new window.google.maps.Marker({
      position: initialLocation,
      map: mapInstanceRef.current,
      draggable: true,
      title: 'Drag to select location'
    });

    // Add marker drag listener
    markerRef.current.addListener('dragend', (event) => {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      
      // Reverse geocode to get address
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const place = results[0];
          const addressComponents = place.address_components || [];
          
          let city = '';
          let state = '';
          let pinCode = '';
          
          addressComponents.forEach(component => {
            const types = component.types;
            if (types.includes('locality') || types.includes('administrative_area_level_2')) {
              city = component.long_name;
            }
            if (types.includes('administrative_area_level_1')) {
              state = component.long_name;
            }
            if (types.includes('postal_code')) {
              pinCode = component.long_name;
            }
          });

          const locationData = {
            address: value?.address || '', // Preserve existing address
            latitude: lat,
            longitude: lng,
            city: city,
            state: state,
            pinCode: pinCode,
            placeId: place.place_id
          };

          onChange(locationData);
        } else {
          // If reverse geocoding fails, still update coordinates
          const locationData = {
            address: value?.address || `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
            latitude: lat,
            longitude: lng,
            city: value?.city || '',
            state: value?.state || '',
            pinCode: value?.pinCode || ''
          };
          onChange(locationData);
        }
      });
    });

    // Add map click listener
    mapInstanceRef.current.addListener('click', (event) => {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      
      // Move marker to clicked location
      markerRef.current.setPosition({ lat, lng });
      
      // Trigger the same logic as marker drag
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const place = results[0];
          const addressComponents = place.address_components || [];
          
          let city = '';
          let state = '';
          let pinCode = '';
          
          addressComponents.forEach(component => {
            const types = component.types;
            if (types.includes('locality') || types.includes('administrative_area_level_2')) {
              city = component.long_name;
            }
            if (types.includes('administrative_area_level_1')) {
              state = component.long_name;
            }
            if (types.includes('postal_code')) {
              pinCode = component.long_name;
            }
          });

          const locationData = {
            address: value?.address || '', // Preserve existing address
            latitude: lat,
            longitude: lng,
            city: city,
            state: state,
            pinCode: pinCode,
            placeId: place.place_id
          };

          onChange(locationData);
        }
      });
    });
  };

  useEffect(() => {
    if (isLoaded && inputRef.current && !autocompleteRef.current) {
      // Initialize the autocomplete
      autocompleteRef.current = new window.google.maps.places.Autocomplete(
        inputRef.current,
        {
          types: ['establishment', 'geocode'],
          componentRestrictions: { country: 'IN' }, // Restrict to India
        }
      );

      // Add place changed listener
      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        
        if (place.geometry && place.geometry.location) {
          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          
          // Extract address components
          const addressComponents = place.address_components || [];
          let city = '';
          let state = '';
          let pinCode = '';
          
          addressComponents.forEach(component => {
            const types = component.types;
            if (types.includes('locality') || types.includes('administrative_area_level_2')) {
              city = component.long_name;
            }
            if (types.includes('administrative_area_level_1')) {
              state = component.long_name;
            }
            if (types.includes('postal_code')) {
              pinCode = component.long_name;
            }
          });

          const locationData = {
            address: value?.address || '', // Preserve existing address
            latitude: lat,
            longitude: lng,
            city: city,
            state: state,
            pinCode: pinCode,
            placeId: place.place_id
          };

          onChange(locationData);
          
          // Update map if it's visible
          if (mapInstanceRef.current && markerRef.current) {
            const newPosition = { lat: lat, lng: lng };
            mapInstanceRef.current.setCenter(newPosition);
            mapInstanceRef.current.setZoom(15);
            markerRef.current.setPosition(newPosition);
          }
        }
      });
    }
  }, [isLoaded, onChange]);

  const handleInputChange = (e) => {
    // Update the display value
    onChange({
      ...value,
      address: e.target.value
    });
  };

  if (loadError) {
    return (
      <div className="w-full">
        <input
          type="text"
          value={value?.address || ''}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${className}`}
        />
        <p className="mt-1 text-sm text-yellow-600">
          Google Maps not available. Using basic text input.
        </p>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <input
        ref={inputRef}
        type="text"
        value={value?.address || ''}
        onChange={handleInputChange}
        placeholder={isLoaded ? placeholder : "Loading Google Maps..."}
        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        required={required}
        disabled={!isLoaded}
      />
      
      {!isLoaded && (
         <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
           <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
         </div>
       )}
      
      {showMap && isLoaded && (
        <div className="mt-3 border rounded-md overflow-hidden">
          <div 
            ref={mapRef}
            className="w-full h-64"
            style={{ minHeight: '256px' }}
          />
          <div className="p-2 bg-gray-50 text-xs text-gray-600">
            💡 Click on the map or drag the marker to select a location
          </div>
        </div>
      )}
      
      {loadError && (
        <div className="mt-1 text-sm text-red-600">
          Error loading Google Maps: {loadError}
        </div>
      )}
      
      {error && (
        <div className="mt-1 text-sm text-red-600">
          {error}
        </div>
      )}
      
      {value?.latitude && value?.longitude && (
        <div className="mt-1 text-xs text-gray-500">
          Coordinates: {value.latitude.toFixed(6)}, {value.longitude.toFixed(6)}
        </div>
      )}
    </div>
  );
};

export default GPSLocationField;