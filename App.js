import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  SafeAreaView,
  StatusBar,
  Modal,
  Animated,
} from 'react-native';

// --- INITIAL DATA ---
const INITIAL_STATS = {
  totalCapacity: 400,
  boysCount: 185,
  girlsCount: 165,
};

const FOOD_MENU = {
  Breakfast: { items: 'Aloo Paratha, Curd, Tea / Coffee (7:30 AM - 9:30 AM)', votes: 24, voted: false },
  Lunch: { items: 'Rice, Dal Tadka, Mix Veg, Roti, Salad (12:30 PM - 2:30 PM)', votes: 18, voted: false },
  Snacks: { items: 'Samosa, Mint Chutney, Masala Chai (5:00 PM - 6:00 PM)', votes: 41, voted: false },
  Dinner: { items: 'Jeera Rice, Paneer Butter Masala / Chicken Curry, Roti, Gulab Jamun (8:00 PM - 10:00 PM)', votes: 56, voted: false },
};

const INITIAL_ANNOUNCEMENTS = [
  {
    id: '1',
    type: 'Water',
    title: 'Water Supply Maintenance',
    desc: 'Water supply will be suspended tomorrow from 10 AM to 2 PM for overhead tank cleaning.',
    time: '10 mins ago',
    urgent: true,
    ackCount: 48,
    acked: false,
  },
  {
    id: '2',
    type: 'Event',
    title: 'Annual Hostel Fest - "Utsav 2026"',
    desc: 'Registrations open for cultural night, DJ evening & inter-wing sports at the main courtyard.',
    time: '1 hour ago',
    urgent: false,
    ackCount: 92,
    acked: false,
  },
  {
    id: '3',
    type: 'Security',
    title: 'Strict 10:00 PM Gate Curfew',
    desc: 'Main gates close sharply at 10:00 PM. Scan night QR before curfew or warden alert triggers.',
    time: 'Today, 6:00 PM',
    urgent: true,
    ackCount: 115,
    acked: false,
  },
];

const INITIAL_GALLERY = [
  {
    id: '1',
    title: 'Diwali Night Celebration 2026 ✨',
    author: 'Ananya (Girls Wing)',
    uri: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80',
    likes: 42,
    liked: false,
    comments: [
      { id: 'c1', user: 'Rohan (B-305)', text: 'Best night of the semester!' },
      { id: 'c2', user: 'Priya (G-112)', text: 'The courtyard lights looked insane 🔥' },
    ],
  },
  {
    id: '2',
    title: 'Freshers Welcome Party 🎉',
    author: 'Kabir (Boys Wing)',
    uri: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600&q=80',
    likes: 68,
    liked: false,
    comments: [
      { id: 'c3', user: 'Diya (G-201)', text: 'Welcome juniors!!' },
    ],
  },
];

export default function App() {
  // --- AUTH & USER STATE ---
  const [currentUser, setCurrentUser] = useState(null);
  const [loginName, setLoginName] = useState('');
  const [loginRoom, setLoginRoom] = useState('');
  const [loginGender, setLoginGender] = useState('Girl');

  // --- NAVIGATION STATE ---
  const [activeTab, setActiveTab] = useState('Dashboard');

  // --- INTERACTIVE STATES ---
  const [qrScannedTime, setQrScannedTime] = useState(null);
  const [feePaid, setFeePaid] = useState(false);
  const [pdfModalVisible, setPdfModalVisible] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState('All');

  // --- ANNOUNCEMENTS & ALERTS STATE ---
  const [announcements, setAnnouncements] = useState(INITIAL_ANNOUNCEMENTS);
  const [newAnnounceTitle, setNewAnnounceTitle] = useState('');
  const [newAnnounceDesc, setNewAnnounceDesc] = useState('');
  const [newAnnounceType, setNewAnnounceType] = useState('Event');
  const [showAnnounceForm, setShowAnnounceForm] = useState(false);

  // --- FOOD MENU POLL STATE ---
  const [menuState, setMenuState] = useState(FOOD_MENU);

  // --- CHAT STATES ---
  const [activeChatRoom, setActiveChatRoom] = useState('Girl');
  const [messageInput, setMessageInput] = useState('');
  const [girlsMessages, setGirlsMessages] = useState([
    { id: '1', sender: 'Ananya (Room G-204)', text: 'Hey girls, anyone up for group study in the common room?', likes: 3, liked: false },
    { id: '2', sender: 'Priya (Room G-112)', text: 'Joining in 10 mins! Bringing snacks 🍪', likes: 5, liked: false },
  ]);
  const [boysMessages, setBoysMessages] = useState([
    { id: '1', sender: 'Rohan (Room B-305)', text: 'Cricket match at 5 PM in the courtyard, bring the kit.', likes: 4, liked: false },
    { id: '2', sender: 'Kabir (Room B-108)', text: 'Count me in! Let’s beat 2nd floor team.', likes: 6, liked: false },
  ]);

  // --- GALLERY (LIKES + COMMENTS) STATES ---
  const [gallery, setGallery] = useState(INITIAL_GALLERY);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [commentInputs, setCommentInputs] = useState({});

  // ==========================================
  // HANDLERS
  // ==========================================
  const handleLogin = () => {
    if (!loginName.trim() || !loginRoom.trim()) {
      Alert.alert('Missing Details', 'Please enter your Name and Room Number.');
      return;
    }
    setCurrentUser({
      name: loginName.trim(),
      room: loginRoom.trim(),
      gender: loginGender,
      studentId: `HST2026-${Math.floor(1000 + Math.random() * 9000)}`,
      bloodGroup: 'O+',
      emergencyContact: '+91 98765 43210',
    });
    setActiveChatRoom(loginGender);
  };

  const handleScanNightQR = () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setQrScannedTime(timeString);
    Alert.alert(
      'Night Gate QR Verified ✅',
      `Safety check-in logged for ${currentUser.name} (${currentUser.gender}s Wing) at ${timeString}.`
    );
  };

  // Announcement Handlers
  const handleToggleAck = (id) => {
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              acked: !item.acked,
              ackCount: item.acked ? item.ackCount - 1 : item.ackCount + 1,
            }
          : item
      )
    );
  };

  const handlePostAnnouncement = () => {
    if (!newAnnounceTitle.trim() || !newAnnounceDesc.trim()) {
      Alert.alert('Incomplete', 'Please enter both a title and details for the announcement.');
      return;
    }
    const created = {
      id: Date.now().toString(),
      type: newAnnounceType,
      title: newAnnounceTitle.trim(),
      desc: newAnnounceDesc.trim(),
      time: `Just now • by ${currentUser.name}`,
      urgent: newAnnounceType === 'Water' || newAnnounceType === 'Security',
      ackCount: 1,
      acked: true,
    };
    setAnnouncements([created, ...announcements]);
    setNewAnnounceTitle('');
    setNewAnnounceDesc('');
    setShowAnnounceForm(false);
    Alert.alert('Published 📢', 'Live announcement broadcasted to all hostel residents!');
  };

  // Food Upvote Handler
  const handleVoteMeal = (mealKey) => {
    setMenuState((prev) => {
      const target = prev[mealKey];
      return {
        ...prev,
        [mealKey]: {
          ...target,
          voted: !target.voted,
          votes: target.voted ? target.votes - 1 : target.votes + 1,
        },
      };
    });
  };

  // Chat Handlers
  const handleChatRoomSwitch = (targetRoom) => {
    if (currentUser.gender !== targetRoom) {
      Alert.alert(
        'Access Restricted 🔒',
        `You are logged in as a ${currentUser.gender}. The ${targetRoom}s Wing Chat is strictly locked.`
      );
      return;
    }
    setActiveChatRoom(targetRoom);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    const newMsg = {
      id: Date.now().toString(),
      sender: `${currentUser.name} (Room ${currentUser.room})`,
      text: messageInput.trim(),
      likes: 0,
      liked: false,
    };
    if (activeChatRoom === 'Girl') {
      setGirlsMessages([...girlsMessages, newMsg]);
    } else {
      setBoysMessages([...boysMessages, newMsg]);
    }
    setMessageInput('');
  };

  const handleLikeMessage = (msgId) => {
    const updater = (list) =>
      list.map((m) =>
        m.id === msgId
          ? { ...m, liked: !m.liked, likes: m.liked ? m.likes - 1 : m.likes + 1 }
          : m
      );
    if (activeChatRoom === 'Girl') setGirlsMessages(updater);
    else setBoysMessages(updater);
  };

  // Gallery Likes & Comments Handlers
  const handleToggleLikePost = (postId) => {
    setGallery((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.liked ? post.likes - 1 : post.likes + 1,
            }
          : post
      )
    );
  };

  const handleAddComment = (postId) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;

    setGallery((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: Date.now().toString(),
                  user: `${currentUser.name} (${currentUser.room})`,
                  text,
                },
              ],
            }
          : post
      )
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleAddCelebrationPost = () => {
    if (!newPostTitle.trim()) {
      Alert.alert('Caption Required', 'Enter a celebration title to post.');
      return;
    }
    const sampleImages = [
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80',
      'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&q=80',
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80',
    ];
    const randomImg = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    setGallery([
      {
        id: Date.now().toString(),
        title: newPostTitle.trim(),
        author: `${currentUser.name} (${currentUser.gender}s Wing)`,
        uri: randomImg,
        likes: 1,
        liked: true,
        comments: [],
      },
      ...gallery,
    ]);
    setNewPostTitle('');
    Alert.alert('Posted 🎉', 'Your celebration photo is live on the wall!');
  };

  // ==========================================
  // 1. LOGIN SCREEN
  // ==========================================
  if (!currentUser) {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1E293B" />
        <View style={styles.loginCard}>
          <Text style={styles.loginTitle}>🏢 Campus Haven Hostel</Text>
          <Text style={styles.loginSubtitle}>Girls & Boys Smart Hostel Community</Text>

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Aarav Sharma or Diya Verma"
            value={loginName}
            onChangeText={setLoginName}
          />

          <Text style={styles.label}>Room Number</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., B-204 or G-105"
            value={loginRoom}
            onChangeText={setLoginRoom}
          />

          <Text style={styles.label}>Select Wing (Auto-Locks Opposite Chat)</Text>
          <View style={styles.genderRow}>
            <TouchableOpacity
              style={[styles.genderBtn, loginGender === 'Girl' && styles.genderBtnActiveGirl]}
              onPress={() => setLoginGender('Girl')}
            >
              <Text style={[styles.genderText, loginGender === 'Girl' && styles.genderTextActive]}>
                👩 Girls Wing
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.genderBtn, loginGender === 'Boy' && styles.genderBtnActiveBoy]}
              onPress={() => setLoginGender('Boy')}
            >
              <Text style={[styles.genderText, loginGender === 'Boy' && styles.genderTextActive]}>
                👨 Boys Wing
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin}>
            <Text style={styles.primaryBtnText}>Enter Hostel Portal →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ==========================================
  // 2. MAIN APP TABS
  // ==========================================
  const totalLiving = INITIAL_STATS.boysCount + INITIAL_STATS.girlsCount;

  const renderDashboard = () => (
    <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
      {/* Live Student Counts */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📊 Live Hostel Occupancy</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: '#EFF6FF' }]}>
            <Text style={styles.statNumber}>{totalLiving}</Text>
            <Text style={styles.statLabel}>Total Living</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#FDF2F8' }]}>
            <Text style={[styles.statNumber, { color: '#DB2777' }]}>{INITIAL_STATS.girlsCount}</Text>
            <Text style={styles.statLabel}>Girls Living</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#F0FDF4' }]}>
            <Text style={[styles.statNumber, { color: '#16A34A' }]}>{INITIAL_STATS.boysCount}</Text>
            <Text style={styles.statLabel}>Boys Living</Text>
          </View>
        </View>
      </View>

      {/* Night Gate QR Scanner */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🛡️ Night Gate Safety QR Check-In</Text>
        <Text style={styles.mutedText}>
          Mandatory scan before 10:00 PM gate closure for safety tracking.
        </Text>
        <View style={styles.qrBox}>
          <View style={styles.qrVisual}>
            <Text style={styles.qrCodeIcon}>🏁 QR</Text>
            <Text style={styles.qrSub}>GATE-01</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.boldText}>
              {qrScannedTime ? `✅ Checked In (${qrScannedTime})` : '⚠️ Pending Night Scan'}
            </Text>
            <TouchableOpacity
              style={[styles.scanBtn, qrScannedTime && { backgroundColor: '#16A34A' }]}
              onPress={handleScanNightQR}
            >
              <Text style={styles.scanBtnText}>
                {qrScannedTime ? 'Re-Verify Gate QR' : 'Scan Gate QR Now'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Live Announcements, Water Shortage & Events Board */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>📢 Live Announcements & Alerts</Text>
          <TouchableOpacity
            style={styles.smallAddBtn}
            onPress={() => setShowAnnounceForm(!showAnnounceForm)}
          >
            <Text style={styles.smallAddBtnText}>{showAnnounceForm ? '✕ Close' : '+ Broadcast'}</Text>
          </TouchableOpacity>
        </View>

        {showAnnounceForm && (
          <View style={styles.announceForm}>
            <View style={styles.chipRow}>
              {['Water', 'Event', 'Security'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeChip, newAnnounceType === type && styles.typeChipActive]}
                  onPress={() => setNewAnnounceType(type)}
                >
                  <Text style={[styles.typeChipText, newAnnounceType === type && { color: '#FFF' }]}>
                    {type === 'Water' ? '💧 Water' : type === 'Event' ? '🎉 Event' : '🔒 Alert'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.input}
              placeholder="Announcement Headline..."
              value={newAnnounceTitle}
              onChangeText={setNewAnnounceTitle}
            />
            <TextInput
              style={styles.input}
              placeholder="Details (e.g., Water tanker arriving at 4 PM)..."
              value={newAnnounceDesc}
              onChangeText={setNewAnnounceDesc}
            />
            <TouchableOpacity style={styles.primaryBtn} onPress={handlePostAnnouncement}>
              <Text style={styles.primaryBtnText}>Post Live Announcement</Text>
            </TouchableOpacity>
          </View>
        )}

        {announcements.map((item) => (
          <View
            key={item.id}
            style={[styles.alertItem, item.urgent ? styles.alertUrgent : styles.alertNormal]}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.alertBadge}>
                {item.type === 'Water' ? '💧 WATER ALERT' : item.type === 'Event' ? '🎉 EVENT' : '🔒 SECURITY'}
              </Text>
              <Text style={styles.timeText}>{item.time}</Text>
            </View>
            <Text style={styles.boldText}>{item.title}</Text>
            <Text style={styles.bodyText}>{item.desc}</Text>

            <TouchableOpacity
              style={[styles.ackBtn, item.acked && styles.ackBtnActive]}
              onPress={() => handleToggleAck(item.id)}
            >
              <Text style={[styles.ackBtnText, item.acked && { color: '#FFF' }]}>
                {item.acked ? `👍 Noted (${item.ackCount})` : `✋ Acknowledge (${item.ackCount})`}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Interactive Food Menu with Live Upvotes */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🍽️ Today's Mess Menu (Tap to Vote)</Text>
        {Object.entries(menuState).map(([meal, data]) => (
          <View key={meal} style={styles.menuRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.mealTitle}>{meal}</Text>
              <Text style={styles.mealDesc}>{data.items}</Text>
            </View>
            <TouchableOpacity
              style={[styles.voteBtn, data.voted && styles.voteBtnActive]}
              onPress={() => handleVoteMeal(meal)}
            >
              <Text style={[styles.voteText, data.voted && { color: '#FFF' }]}>
                🔥 {data.votes}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Hostel Rules PDF */}
      <View style={[styles.card, { marginBottom: 30 }]}>
        <Text style={styles.cardTitle}>📄 Hostel Rules & Regulations (PDF)</Text>
        <Text style={styles.mutedText}>Official Compliance Handbook — Hostel_Rules_2026.pdf</Text>
        <TouchableOpacity style={styles.pdfBtn} onPress={() => setPdfModalVisible(true)}>
          <Text style={styles.pdfBtnText}>📥 Open Hostel_Rules_2026.pdf</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderMapView = () => (
    <ScrollView style={styles.scrollArea}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🗺️ Interactive Building Architecture Map</Text>
        <Text style={styles.mutedText}>Filter floors to inspect hostel layout & wing security</Text>

        {/* Floor Filter Pills */}
        <View style={styles.chipRow}>
          {['All', 'Ground', 'Floor 1-2', 'Floor 3'].map((fl) => (
            <TouchableOpacity
              key={fl}
              style={[styles.typeChip, selectedFloor === fl && styles.typeChipActive]}
              onPress={() => setSelectedFloor(fl)}
            >
              <Text style={[styles.typeChipText, selectedFloor === fl && { color: '#FFF' }]}>{fl}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.blueprintContainer}>
          {/* Girls Wing */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => Alert.alert('North Wing (Girls)', '165 Girls • Biometric Face-Lock • Warden: Mrs. Sharma')}
            style={[styles.buildingBlock, { backgroundColor: '#FCE7F3', borderColor: '#DB2777' }]}
          >
            <Text style={[styles.blockTitle, { color: '#9D174D' }]}>
              👩 NORTH WING: GIRLS HOSTEL ({selectedFloor})
            </Text>
            <Text style={styles.blockSub}>165 Residents • Biometric Entry • CCTV Monitored</Text>
            <Text style={styles.blockSub}>
              {selectedFloor === 'Ground'
                ? 'Ground Floor: Girls Warden Office, Sick Bay & Common Study Hall'
                : 'Rooms G-101 to G-420 • Solar Water Heaters'}
            </Text>
          </TouchableOpacity>

          {/* Courtyard & Mess */}
          <View style={styles.courtyardRow}>
            <TouchableOpacity
              onPress={() => Alert.alert('Central Mess', 'Capacity: 250 students • Separate Veg & Non-Veg counters')}
              style={[styles.subBlock, { backgroundColor: '#FEF3C7', borderColor: '#D97706' }]}
            >
              <Text style={styles.blockTitle}>🍽️ Central Mess</Text>
              <Text style={styles.blockSub}>Tap for details</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => Alert.alert('Main Courtyard', 'Venue for Utsav 2026, Badminton & Evening Gatherings')}
              style={[styles.subBlock, { backgroundColor: '#E0F2FE', borderColor: '#0284C7' }]}
            >
              <Text style={styles.blockTitle}>🌳 Courtyard</Text>
              <Text style={styles.blockSub}>Events Arena</Text>
            </TouchableOpacity>
          </View>

          {/* Boys Wing */}
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => Alert.alert('South Wing (Boys)', '185 Boys • Smart Card Entry • Warden: Mr. Verma')}
            style={[styles.buildingBlock, { backgroundColor: '#DCFCE7', borderColor: '#16A34A' }]}
          >
            <Text style={[styles.blockTitle, { color: '#166534' }]}>
              👨 SOUTH WING: BOYS HOSTEL ({selectedFloor})
            </Text>
            <Text style={styles.blockSub}>185 Residents • Separate Entry • Indoor Games Room</Text>
            <Text style={styles.blockSub}>
              {selectedFloor === 'Ground'
                ? 'Ground Floor: Boys Warden Office, Gym & TV Lounge'
                : 'Rooms B-101 to B-425 • RO Water Coolers'}
            </Text>
          </TouchableOpacity>

          <View style={styles.gateBanner}>
            <Text style={styles.gateText}>🚧 MAIN SECURITY GATE & NIGHT QR SCANNER (CLOSES 10:00 PM) 🚧</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  const renderChatView = () => {
    const messages = activeChatRoom === 'Girl' ? girlsMessages : boysMessages;
    return (
      <View style={styles.chatContainer}>
        <View style={styles.chatHeaderTabs}>
          <TouchableOpacity
            style={[
              styles.chatTab,
              activeChatRoom === 'Girl' && styles.chatTabActiveGirl,
              currentUser.gender !== 'Girl' && styles.chatTabLocked,
            ]}
            onPress={() => handleChatRoomSwitch('Girl')}
          >
            <Text style={styles.chatTabText}>
              {currentUser.gender === 'Girl' ? '💬 Girls Chat (Unlocked)' : '🔒 Girls Chat (Locked)'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.chatTab,
              activeChatRoom === 'Boy' && styles.chatTabActiveBoy,
              currentUser.gender !== 'Boy' && styles.chatTabLocked,
            ]}
            onPress={() => handleChatRoomSwitch('Boy')}
          >
            <Text style={styles.chatTabText}>
              {currentUser.gender === 'Boy' ? '💬 Boys Chat (Unlocked)' : '🔒 Boys Chat (Locked)'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.messageList}>
          {messages.map((msg) => (
            <View key={msg.id} style={styles.messageBubble}>
              <View style={styles.rowBetween}>
                <Text style={styles.messageSender}>{msg.sender}</Text>
                <TouchableOpacity onPress={() => handleLikeMessage(msg.id)}>
                  <Text style={styles.msgLikeText}>
                    {msg.liked ? '❤️' : '🤍'} {msg.likes}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.messageText}>{msg.text}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.chatInputRow}>
          <TextInput
            style={styles.chatInput}
            placeholder={`Message ${activeChatRoom}s Wing...`}
            value={messageInput}
            onChangeText={setMessageInput}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSendMessage}>
            <Text style={styles.sendBtnText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderGalleryView = () => (
    <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
      {/* Create Celebration Post */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📸 Post Celebration Memory</Text>
        <View style={styles.postRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0, marginRight: 8 }]}
            placeholder="Caption (e.g., Midnight Birthday Bash 🎂)..."
            value={newPostTitle}
            onChangeText={setNewPostTitle}
          />
          <TouchableOpacity style={styles.postBtn} onPress={handleAddCelebrationPost}>
            <Text style={styles.primaryBtnText}>+ Post</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Interactive Feed with Live Likes & Comments */}
      {gallery.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.postAuthor}>{item.author}</Text>
          <Image source={{ uri: item.uri }} style={styles.galleryImage} />
          <Text style={styles.boldText}>{item.title}</Text>

          {/* Like & Comment Counter Bar */}
          <View style={styles.actionBar}>
            <TouchableOpacity
              style={[styles.likePill, item.liked && styles.likePillActive]}
              onPress={() => handleToggleLikePost(item.id)}
            >
              <Text style={[styles.likePillText, item.liked && { color: '#DB2777' }]}>
                {item.liked ? '❤️ Liked' : '🤍 Like'} ({item.likes})
              </Text>
            </TouchableOpacity>
            <Text style={styles.mutedText}>💬 {item.comments.length} Comments</Text>
          </View>

          {/* Comments List */}
          <View style={styles.commentsSection}>
            {item.comments.map((c) => (
              <View key={c.id} style={styles.commentBubble}>
                <Text style={styles.commentUser}>{c.user}: </Text>
                <Text style={styles.commentText}>{c.text}</Text>
              </View>
            ))}

            {/* Add Live Comment Input */}
            <View style={styles.addCommentRow}>
              <TextInput
                style={styles.commentInput}
                placeholder="Write a comment..."
                value={commentInputs[item.id] || ''}
                onChangeText={(txt) =>
                  setCommentInputs((prev) => ({ ...prev, [item.id]: txt }))
                }
              />
              <TouchableOpacity
                style={styles.commentSendBtn}
                onPress={() => handleAddComment(item.id)}
              >
                <Text style={styles.commentSendText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  const renderProfileAndFees = () => (
    <ScrollView style={styles.scrollArea}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🎓 Student Profile</Text>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{currentUser.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.profileName}>{currentUser.name}</Text>
            <Text style={styles.mutedText}>ID: {currentUser.studentId}</Text>
            <Text style={styles.badgeTag}>
              {currentUser.gender === 'Girl' ? '👩 Girls Wing' : '👨 Boys Wing'} • Room {currentUser.room}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
        <Text style={styles.bodyText}>🩸 Blood Group: {currentUser.bloodGroup}</Text>
        <Text style={styles.bodyText}>📞 Emergency Contact: {currentUser.emergencyContact}</Text>
        <Text style={styles.bodyText}>
          🛡️ Night QR Status: {qrScannedTime ? `Verified at ${qrScannedTime}` : 'Not scanned yet'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>💳 Separate Hostel Fees</Text>
        <Text style={styles.mutedText}>Billed separately from academic tuition</Text>
        <View style={styles.feeRow}>
          <Text style={styles.bodyText}>Room Rent ({currentUser.gender}s Wing)</Text>
          <Text style={styles.boldText}>₹45,000</Text>
        </View>
        <View style={styles.feeRow}>
          <Text style={styles.bodyText}>Annual Mess & Food Charges</Text>
          <Text style={styles.boldText}>₹32,000</Text>
        </View>
        <View style={styles.feeRow}>
          <Text style={styles.bodyText}>Security & Maintenance Deposit</Text>
          <Text style={styles.boldText}>₹3,000</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.feeRow}>
          <Text style={styles.cardTitle}>Total Hostel Fee</Text>
          <Text style={[styles.cardTitle, { color: '#2563EB' }]}>₹80,000</Text>
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, feePaid && { backgroundColor: '#16A34A' }]}
          onPress={() => {
            setFeePaid(true);
            Alert.alert('Payment Successful ✅', 'Hostel fee receipt #HST-9921 generated.');
          }}
        >
          <Text style={styles.primaryBtnText}>
            {feePaid ? '✅ Hostel Fees Paid (Receipt Ready)' : 'Pay Hostel Fees Now'}
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.primaryBtn, { backgroundColor: '#EF4444', marginBottom: 30 }]}
        onPress={() => setCurrentUser(null)}
      >
        <Text style={styles.primaryBtnText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E293B" />

      <View style={styles.topHeader}>
        <View>
          <Text style={styles.headerTitle}>🏢 Campus Haven Hostel</Text>
          <Text style={styles.headerSub}>
            {currentUser.name} • {currentUser.gender}s Wing
          </Text>
        </View>
        <TouchableOpacity onPress={() => setActiveTab('Profile')} style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>Room {currentUser.room}</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }}>
        {activeTab === 'Dashboard' && renderDashboard()}
        {activeTab === 'Map' && renderMapView()}
        {activeTab === 'Chat' && renderChatView()}
        {activeTab === 'Gallery' && renderGalleryView()}
        {activeTab === 'Profile' && renderProfileAndFees()}
      </View>

      <View style={styles.bottomNav}>
        {[
          { key: 'Dashboard', icon: '🏠', label: 'Home' },
          { key: 'Map', icon: '🗺️', label: 'Map' },
          { key: 'Chat', icon: '💬', label: 'Chat' },
          { key: 'Gallery', icon: '📸', label: 'Social' },
          { key: 'Profile', icon: '👤', label: 'Profile' },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={styles.navItem}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.navIcon}>{tab.icon}</Text>
            <Text style={[styles.navLabel, activeTab === tab.key && styles.navLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* PDF Modal */}
      <Modal visible={pdfModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>📄 Hostel_Rules_2026.pdf</Text>
            <ScrollView style={{ maxHeight: 340, marginVertical: 10 }}>
              <Text style={styles.pdfSection}>1. Night Curfew & QR Check-In</Text>
              <Text style={styles.bodyText}>
                Return before 10:00 PM and scan the main gate QR code for safety tracking.
              </Text>
              <Text style={styles.pdfSection}>2. Wing Segregation</Text>
              <Text style={styles.bodyText}>
                Entry into the opposite gender wing is strictly prohibited.
              </Text>
              <Text style={styles.pdfSection}>3. Mess Timings</Text>
              <Text style={styles.bodyText}>
                Meals are served strictly within scheduled timings.
              </Text>
              <Text style={styles.pdfSection}>4. Water & Power Conservation</Text>
              <Text style={styles.bodyText}>
                Report water shortages or leaks immediately on the announcements board.
              </Text>
              <Text style={styles.pdfSection}>5. Separate Hostel Fee Policy</Text>
              <Text style={styles.bodyText}>
                Hostel fees are billed and tracked separately from college tuition.
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.primaryBtn} onPress={() => setPdfModalVisible(false)}>
              <Text style={styles.primaryBtnText}>Close PDF</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  loginContainer: { flex: 1, backgroundColor: '#1E293B', justifyContent: 'center', padding: 20 },
  loginCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24 },
  loginTitle: { fontSize: 22, fontWeight: 'bold', color: '#0F172A', textAlign: 'center' },
  loginSubtitle: { fontSize: 13, color: '#64748B', textAlign: 'center', marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  genderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  genderBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  genderBtnActiveGirl: { backgroundColor: '#FCE7F3', borderColor: '#DB2777' },
  genderBtnActiveBoy: { backgroundColor: '#DCFCE7', borderColor: '#16A34A' },
  genderText: { fontWeight: '600', color: '#475569' },
  genderTextActive: { color: '#0F172A', fontWeight: 'bold' },
  primaryBtn: { backgroundColor: '#2563EB', padding: 14, borderRadius: 10, alignItems: 'center' },
  primaryBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },

  topHeader: {
    backgroundColor: '#1E293B',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' },
  headerSub: { color: '#94A3B8', fontSize: 12, marginTop: 2 },
  headerBadge: { backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  headerBadgeText: { color: '#F8FAFC', fontWeight: 'bold', fontSize: 12 },

  scrollArea: { padding: 14 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, marginBottom: 14 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 8 },
  mutedText: { fontSize: 12, color: '#64748B', marginBottom: 8 },
  bodyText: { fontSize: 13, color: '#334155', marginBottom: 6, lineHeight: 18 },
  boldText: { fontSize: 14, fontWeight: 'bold', color: '#1E293B', marginBottom: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },

  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  statBox: { flex: 1, padding: 12, borderRadius: 10, alignItems: 'center', marginHorizontal: 4 },
  statNumber: { fontSize: 22, fontWeight: 'bold', color: '#2563EB' },
  statLabel: { fontSize: 11, color: '#475569', marginTop: 2, fontWeight: '600' },

  qrBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qrVisual: {
    width: 74,
    height: 74,
    backgroundColor: '#0F172A',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qrCodeIcon: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  qrSub: { color: '#94A3B8', fontSize: 9, marginTop: 4 },
  scanBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  scanBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },

  smallAddBtn: { backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  smallAddBtnText: { color: '#2563EB', fontWeight: 'bold', fontSize: 12 },
  announceForm: { backgroundColor: '#F8FAFC', padding: 12, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  chipRow: { flexDirection: 'row', marginBottom: 10 },
  typeChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16, backgroundColor: '#E2E8F0', marginRight: 6 },
  typeChipActive: { backgroundColor: '#2563EB' },
  typeChipText: { fontSize: 12, fontWeight: '600', color: '#334155' },

  alertItem: { padding: 12, borderRadius: 10, marginBottom: 10, borderLeftWidth: 4 },
  alertUrgent: { backgroundColor: '#FEF2F2', borderLeftColor: '#EF4444' },
  alertNormal: { backgroundColor: '#F0F9FF', borderLeftColor: '#0284C7' },
  alertBadge: { fontSize: 10, fontWeight: 'bold', color: '#475569' },
  timeText: { fontSize: 10, color: '#64748B' },
  ackBtn: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14, marginTop: 4 },
  ackBtnActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  ackBtnText: { fontSize: 11, fontWeight: 'bold', color: '#334155' },

  menuRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 8 },
  mealTitle: { fontSize: 13, fontWeight: 'bold', color: '#2563EB' },
  mealDesc: { fontSize: 12, color: '#334155' },
  voteBtn: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  voteBtnActive: { backgroundColor: '#F97316' },
  voteText: { fontSize: 12, fontWeight: 'bold', color: '#334155' },

  pdfBtn: { backgroundColor: '#334155', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 6 },
  pdfBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },

  blueprintContainer: { marginTop: 4 },
  buildingBlock: { padding: 14, borderRadius: 10, borderWidth: 2, marginBottom: 10 },
  blockTitle: { fontWeight: 'bold', fontSize: 13, marginBottom: 4 },
  blockSub: { fontSize: 12, color: '#334155' },
  courtyardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  subBlock: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1.5, marginHorizontal: 3, alignItems: 'center' },
  gateBanner: { backgroundColor: '#1E293B', padding: 10, borderRadius: 8, alignItems: 'center' },
  gateText: { color: '#FACC15', fontWeight: 'bold', fontSize: 10, textAlign: 'center' },

  chatContainer: { flex: 1 },
  chatHeaderTabs: { flexDirection: 'row', backgroundColor: '#E2E8F0', padding: 6 },
  chatTab: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center', marginHorizontal: 4 },
  chatTabActiveGirl: { backgroundColor: '#FCE7F3', borderWidth: 1, borderColor: '#DB2777' },
  chatTabActiveBoy: { backgroundColor: '#DCFCE7', borderWidth: 1, borderColor: '#16A34A' },
  chatTabLocked: { backgroundColor: '#CBD5E1', opacity: 0.7 },
  chatTabText: { fontWeight: 'bold', fontSize: 12, color: '#0F172A' },
  messageList: { flex: 1, padding: 14 },
  messageBubble: { backgroundColor: '#FFFFFF', padding: 12, borderRadius: 10, marginBottom: 10 },
  messageSender: { fontSize: 11, fontWeight: 'bold', color: '#2563EB', marginBottom: 4 },
  messageText: { fontSize: 14, color: '#1E293B' },
  msgLikeText: { fontSize: 12, fontWeight: 'bold', color: '#475569' },
  chatInputRow: { flexDirection: 'row', padding: 10, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  chatInput: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  sendBtn: { backgroundColor: '#2563EB', borderRadius: 20, paddingHorizontal: 18, justifyContent: 'center' },
  sendBtnText: { color: '#FFFFFF', fontWeight: 'bold' },

  postRow: { flexDirection: 'row', alignItems: 'center' },
  postBtn: { backgroundColor: '#2563EB', paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10 },
  postAuthor: { fontSize: 12, fontWeight: 'bold', color: '#2563EB', marginBottom: 6 },
  galleryImage: { width: '100%', height: 190, borderRadius: 10, marginBottom: 8 },
  actionBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  likePill: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  likePillActive: { backgroundColor: '#FDF2F8', borderWidth: 1, borderColor: '#FBCFE8' },
  likePillText: { fontSize: 12, fontWeight: 'bold', color: '#334155' },

  commentsSection: { marginTop: 10, backgroundColor: '#F8FAFC', padding: 10, borderRadius: 10 },
  commentBubble: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 },
  commentUser: { fontSize: 12, fontWeight: 'bold', color: '#0F172A' },
  commentText: { fontSize: 12, color: '#334155' },
  addCommentRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  commentInput: { flex: 1, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, fontSize: 12, marginRight: 6 },
  commentSendBtn: { backgroundColor: '#2563EB', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 16 },
  commentSendText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },

  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
  profileName: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  badgeTag: { fontSize: 12, fontWeight: '600', color: '#2563EB', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },

  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 8,
  },
  navItem: { flex: 1, alignItems: 'center' },
  navIcon: { fontSize: 18 },
  navLabel: { fontSize: 11, color: '#64748B', marginTop: 2 },
  navLabelActive: { color: '#2563EB', fontWeight: 'bold' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20 },
  pdfSection: { fontSize: 14, fontWeight: 'bold', color: '#0F172A', marginTop: 10, marginBottom: 2 },
});
