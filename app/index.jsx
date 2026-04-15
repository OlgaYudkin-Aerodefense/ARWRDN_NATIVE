import { StyleSheet, View } from 'react-native'
import React from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import BottomNavBar from '../src/components/ui/BottomNavBar'

const Home = () => {
  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <View style={styles.content} />
        <BottomNavBar activeTab="live" />
      </View>
    </SafeAreaProvider>
  )
}

export default Home

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1117',
  },
  content: {
    flex: 1,
  },
})