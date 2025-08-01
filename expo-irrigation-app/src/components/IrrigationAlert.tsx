import React from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface IrrigationAlertProps {
  isVisible: boolean;
  irrigationNeeded: number; // mm
  soilMoisture: number; // percentage
  onDismiss: () => void;
  onIrrigate: () => void;
}

const IrrigationAlert: React.FC<IrrigationAlertProps> = ({
  isVisible,
  irrigationNeeded,
  soilMoisture,
  onDismiss,
  onIrrigate
}) => {
  const slideAnim = React.useRef(new Animated.Value(-100)).current;
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (isVisible) {
      // Slide in animation
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();

      // Pulse animation for urgent alerts
      if (irrigationNeeded > 20) {
        const pulse = Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.05,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        );
        pulse.start();
        return () => pulse.stop();
      }
    } else {
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isVisible, irrigationNeeded]);

  const getAlertLevel = () => {
    if (irrigationNeeded > 25) return 'critical';
    if (irrigationNeeded > 15) return 'urgent';
    if (irrigationNeeded > 5) return 'warning';
    return 'info';
  };

  const getAlertConfig = () => {
    const level = getAlertLevel();
    switch (level) {
      case 'critical':
        return {
          colors: ['#FF3B30', '#FF6B6B'],
          icon: 'warning',
          title: '🚨 CRITICAL IRRIGATION NEEDED',
          message: 'Immediate irrigation required!',
          textColor: '#FFFFFF'
        };
      case 'urgent':
        return {
          colors: ['#FF9500', '#FFAD33'],
          icon: 'alert-circle',
          title: '⚠️ URGENT IRRIGATION',
          message: 'Irrigation needed soon',
          textColor: '#FFFFFF'
        };
      case 'warning':
        return {
          colors: ['#FFCC02', '#FFD93D'],
          icon: 'water',
          title: '💧 IRRIGATION RECOMMENDED',
          message: 'Consider irrigating',
          textColor: '#1D1D1F'
        };
      default:
        return {
          colors: ['#34C759', '#5AC8FA'],
          icon: 'checkmark-circle',
          title: '✅ OPTIMAL MOISTURE',
          message: 'No irrigation needed',
          textColor: '#FFFFFF'
        };
    }
  };

  const config = getAlertConfig();

  if (!isVisible) return null;

  return (
    <Animated.View style={[
      styles.container,
      { 
        transform: [
          { translateY: slideAnim },
          { scale: pulseAnim }
        ] 
      }
    ]}>
      <LinearGradient
        colors={config.colors}
        style={styles.alertCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name={config.icon} size={24} color={config.textColor} />
          </View>
          <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
            <Ionicons name="close" size={20} color={config.textColor} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.title, { color: config.textColor }]}>
          {config.title}
        </Text>
        
        <Text style={[styles.message, { color: config.textColor }]}>
          {config.message}
        </Text>

        <View style={styles.dataContainer}>
          <View style={styles.dataItem}>
            <Text style={[styles.dataLabel, { color: config.textColor }]}>
              Soil Moisture
            </Text>
            <Text style={[styles.dataValue, { color: config.textColor }]}>
              {soilMoisture.toFixed(1)}%
            </Text>
          </View>
          
          <View style={styles.dataItem}>
            <Text style={[styles.dataLabel, { color: config.textColor }]}>
              Irrigation Needed
            </Text>
            <Text style={[styles.dataValue, { color: config.textColor }]}>
              {irrigationNeeded.toFixed(1)} mm
            </Text>
          </View>
        </View>

        {irrigationNeeded > 5 && (
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={onIrrigate}
          >
            <Ionicons name="water" size={20} color={config.textColor} />
            <Text style={[styles.actionText, { color: config.textColor }]}>
              Start Irrigation
            </Text>
          </TouchableOpacity>
        )}
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 1000,
  },
  alertCard: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dismissButton: {
    padding: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    marginBottom: 16,
    opacity: 0.9,
  },
  dataContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dataItem: {
    flex: 1,
    alignItems: 'center',
  },
  dataLabel: {
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 4,
  },
  dataValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default IrrigationAlert;
