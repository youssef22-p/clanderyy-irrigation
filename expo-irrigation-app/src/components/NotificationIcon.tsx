import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NotificationIconProps {
  hasUrgentAlert?: boolean;
  hasNotifications?: boolean;
  onPress?: () => void;
}

const NotificationIcon: React.FC<NotificationIconProps> = ({ 
  hasUrgentAlert = false,
  hasNotifications = false, 
  onPress 
}) => {
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (hasUrgentAlert) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [hasUrgentAlert, pulseAnim]);

  const getIconColor = () => {
    if (hasUrgentAlert) return "#FF3B30"; // Urgent red
    if (hasNotifications) return "#FF9500"; // Warning orange
    return "#8E8E93"; // Default gray
  };

  const getIconName = () => {
    if (hasUrgentAlert) return "warning";
    if (hasNotifications) return "notifications";
    return "notifications-outline";
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <Animated.View style={[
        styles.iconContainer,
        hasUrgentAlert && { transform: [{ scale: pulseAnim }] }
      ]}>
        <Ionicons 
          name={getIconName()} 
          size={24} 
          color={getIconColor()} 
        />
        {(hasUrgentAlert || hasNotifications) && (
          <View style={[
            styles.badge,
            { backgroundColor: hasUrgentAlert ? '#FF3B30' : '#FF9500' }
          ]}>
            <Text style={styles.badgeText}>
              {hasUrgentAlert ? '!' : '•'}
            </Text>
          </View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    padding: 8,
  },
  iconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default NotificationIcon;
