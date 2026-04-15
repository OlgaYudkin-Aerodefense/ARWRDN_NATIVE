import { StyleSheet, View } from 'react-native'
import React from 'react'
import BottomNavBar from '../src/components/ui/BottomNavBar'
import AirWardenMap from '../src/components/map/AirWardenMap'
import Header from '../src/components/ui/Header'

const Home = () => {
  return (
    <View style={styles.container}>
      <Header />
      <AirWardenMap />
      <BottomNavBar activeTab="live" />
    </View>
  )
}

export default Home

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
})