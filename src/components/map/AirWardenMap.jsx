import { StyleSheet } from 'react-native';
import Mapbox from '@rnmapbox/maps';

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN);

// Bounding box that frames the contiguous US
const US_BOUNDS = {
  ne: [-66.9, 49.4],
  sw: [-124.7, 24.4],
};

export default function AirWardenMap() {
  return (
    <Mapbox.MapView
      style={styles.map}
      styleURL={Mapbox.StyleURL.Light}
      logoEnabled={false}
      attributionEnabled={false}
      scaleBarEnabled={false}
    >
      <Mapbox.Camera
        defaultSettings={{
          bounds: US_BOUNDS,
          padding: { paddingTop: 20, paddingBottom: 20, paddingLeft: 20, paddingRight: 20 },
        }}
      />
    </Mapbox.MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
