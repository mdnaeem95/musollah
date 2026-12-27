import WidgetKit
import SwiftUI

// MARK: - Models
struct PrayerDay: Codable {
    let date: String
    let time: [String: String]
}

struct PrayerTimesEntry: TimelineEntry {
    let date: Date
    let prayerTimes: [String: String]
    let dataSource: DataSource

    enum DataSource {
        /// Official times for this entry's day.
        case live
        /// Example times. Only for the placeholder and the widget gallery.
        case sample
        /// Nothing saved for this day. The views ask the user to open the app.
        case missing
    }
}

// MARK: - Provider
struct Provider: TimelineProvider {
    private static let suiteName = "group.com.rihlah.prayerTimesWidget"
    // Year-agnostic key written by widgetBridge.ts; fall back to the legacy
    // key so older app builds (which only wrote "prayerTimes2025") still work.
    private static let dataKey = "prayerTimesData"
    private static let legacyDataKey = "prayerTimes2025"
    /// Days built ahead, so the times still change at midnight if iOS delays
    /// the next refresh.
    private static let daysAhead = 3

    func placeholder(in context: Context) -> PrayerTimesEntry {
        PrayerTimesEntry(date: Date(), prayerTimes: samplePrayerTimes, dataSource: .sample)
    }

    func getSnapshot(in context: Context, completion: @escaping (PrayerTimesEntry) -> Void) {
        let now = Date()
        let entry = makeEntry(at: now, from: loadSavedDays())

        // The gallery may show example times. A widget in use never does.
        if context.isPreview && entry.dataSource == .missing {
            completion(PrayerTimesEntry(date: now, prayerTimes: samplePrayerTimes, dataSource: .sample))
        } else {
            completion(entry)
        }
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PrayerTimesEntry>) -> Void) {
        let now = Date()
        let savedDays = loadSavedDays()
        let today = prayerCalendar.startOfDay(for: now)
        var entries: [PrayerTimesEntry] = []

        for offset in 0..<Self.daysAhead {
            guard let dayStart = prayerCalendar.date(byAdding: .day, value: offset, to: today) else { continue }

            let first = makeEntry(at: max(now, dayStart), from: savedDays)
            entries.append(first)

            // One entry per prayer, so each dims at its own time.
            let changes = first.prayerTimes.values
                .compactMap { timeStringToDate($0, now: dayStart) }
                .filter { $0 > first.date }
                .sorted()
            entries += changes.map { makeEntry(at: $0, from: savedDays) }
        }

        let tomorrow = prayerCalendar.date(byAdding: .day, value: 1, to: today) ?? now.addingTimeInterval(86400)
        completion(Timeline(entries: entries, policy: .after(tomorrow)))
    }

    private func makeEntry(at date: Date, from savedDays: [String: [String: String]]) -> PrayerTimesEntry {
        guard let times = savedDays[dateKey(for: date)] else {
            return PrayerTimesEntry(date: date, prayerTimes: [:], dataSource: .missing)
        }
        return PrayerTimesEntry(date: date, prayerTimes: times, dataSource: .live)
    }

    /// Saved prayer times, keyed by "D/M/YYYY".
    private func loadSavedDays() -> [String: [String: String]] {
        guard let userDefaults = UserDefaults(suiteName: Self.suiteName),
              let json = userDefaults.string(forKey: Self.dataKey) ?? userDefaults.string(forKey: Self.legacyDataKey),
              let days = try? JSONDecoder().decode([PrayerDay].self, from: Data(json.utf8)) else {
            return [:]
        }
        return Dictionary(
            days.map { ($0.date, $0.time.mapKeys { $0.capitalized }) },
            uniquingKeysWith: { _, latest in latest }
        )
    }

    private var samplePrayerTimes: [String: String] {
        [
            "Subuh": "05:45",
            "Syuruk": "07:03",
            "Zohor": "13:03",
            "Asar": "16:27",
            "Maghrib": "19:06",
            "Isyak": "20:20"
        ]
    }
}

// MARK: - Shared Helpers
extension Dictionary {
    func mapKeys<T: Hashable>(_ transform: (Key) -> T) -> [T: Value] {
        Dictionary<T, Value>(uniqueKeysWithValues: self.map { (transform($0.key), $0.value) })
    }
}

/// Always Gregorian: the saved dates are, even when the phone's calendar is not.
let prayerCalendar = Calendar(identifier: .gregorian)

/// "D/M/YYYY", the format widgetBridge.ts saves.
func dateKey(for date: Date) -> String {
    let parts = prayerCalendar.dateComponents([.year, .month, .day], from: date)
    return "\(parts.day ?? 0)/\(parts.month ?? 0)/\(parts.year ?? 0)"
}

func hasPrayerPassed(_ prayer: String, entry: PrayerTimesEntry) -> Bool {
    guard let timeString = entry.prayerTimes[prayer],
          let date = timeStringToDate(timeString, now: entry.date) else {
        return false
    }
    return entry.date >= date
}

func timeStringToDate(_ time: String, now: Date) -> Date? {
    var components = prayerCalendar.dateComponents([.year, .month, .day], from: now)
    let parts = time.split(separator: ":").compactMap { Int($0) }
    if parts.count == 2 {
        components.hour = parts[0]
        components.minute = parts[1]
        return prayerCalendar.date(from: components)
    }
    return nil
}

// MARK: - Missing Data
/// Shown instead of times when nothing is saved for the day.
struct OpenAppPrompt: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Image(systemName: "arrow.clockwise")
                .font(.system(size: 13, weight: .semibold))
                .accessibilityHidden(true)
            Text("Open Rihlah to update prayer times")
                .font(.system(size: 13, weight: .semibold))
                .minimumScaleFactor(0.8)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    }
}

// MARK: - Standardized Lock Screen Component
struct LockScreenPrayerTimesView: View {
    let entry: PrayerTimesEntry
    let prayers: [String]
    
    var body: some View {
        if entry.dataSource == .missing {
            OpenAppPrompt()
        } else {
            prayerList
        }
    }

    private var prayerList: some View {
        VStack(alignment: .leading, spacing: 4) {
            ForEach(prayers, id: \.self) { prayer in
                let time = entry.prayerTimes[prayer] ?? "--:--"
                let isPast = hasPrayerPassed(prayer, entry: entry)

                HStack(spacing: 6) {
                    Text(prayer)
                        .font(.system(size: 13, weight: .semibold))
                        .frame(width: 52, alignment: .leading)
                        .lineLimit(1)
                        .minimumScaleFactor(0.85)
                        .foregroundColor(isPast ? .gray : .white)

                    Text(time)
                        .font(.system(size: 14, weight: .semibold, design: .monospaced))
                        .foregroundColor(isPast ? .gray : .white)
                }
                .opacity(isPast ? 0.6 : 1.0)
            }
        }
    }
}

// MARK: - Home Widget View
struct PrayerTimesWidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: PrayerTimesEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Prayer Times")
                .font(.system(size: 11, weight: .semibold))
                .foregroundStyle(.secondary)

            if entry.dataSource == .missing {
                OpenAppPrompt()
            } else {
                prayerGrid
            }
        }
        .padding(12)
    }

    private var prayerGrid: some View {
        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
            ForEach(["Subuh", "Syuruk", "Zohor", "Asar", "Maghrib", "Isyak"], id: \.self) { prayer in
                let time = entry.prayerTimes[prayer] ?? "--:--"
                let isPast = hasPrayerPassed(prayer, entry: entry)

                VStack(alignment: .leading, spacing: 2) {
                    Text(prayer)
                        .font(.system(size: 11, weight: .semibold))
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                        .foregroundStyle(isPast ? .secondary : .primary)

                    Text(time)
                        .font(.system(size: 13, design: .monospaced))
                        .foregroundStyle(isPast ? .secondary : .primary)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .opacity(isPast ? 0.5 : 1.0)
            }
        }
    }
}

// MARK: - Widget Declarations
struct PrayerTimesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "PrayerTimesWidget", provider: Provider()) { entry in
            PrayerTimesWidgetView(entry: entry)
                .containerBackground(.ultraThinMaterial, for: .widget)
        }
        .configurationDisplayName("Prayer Times")
        .description("All 6 daily prayer times")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct LeftPrayerTimesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LeftPrayerTimesWidget", provider: Provider()) { entry in
            LockScreenPrayerTimesView(
                entry: entry,
                prayers: ["Subuh", "Syuruk", "Zohor"]
            )
            .containerBackground(.ultraThinMaterial, for: .widget)
        }
        .configurationDisplayName("Prayer Times (Morning)")
        .description("Subuh, Syuruk, Zohor")
        .supportedFamilies([.accessoryRectangular])
    }
}

struct RightPrayerTimesWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "RightPrayerTimesWidget", provider: Provider()) { entry in
            LockScreenPrayerTimesView(
                entry: entry,
                prayers: ["Asar", "Maghrib", "Isyak"]
            )
            .containerBackground(.ultraThinMaterial, for: .widget)
        }
        .configurationDisplayName("Prayer Times (Evening)")
        .description("Asar, Maghrib, Isyak")
        .supportedFamilies([.accessoryRectangular])
    }
}
