/* ShiftDeck 1.4.2 - calendar powered shift cockpit, no external dependencies.
 * Copyright 2026. MIT License.
 */
(() => {
  'use strict';
  const VERSION='1.4.2';
  const E = value => String(value ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const pad = n => String(n).padStart(2, '0');
  const dkey = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const fromKey = key => new Date(Number(key.slice(0,4)), Number(key.slice(5,7))-1, Number(key.slice(8,10)));
  const addDays = (date,n) => { const d = new Date(date.getFullYear(),date.getMonth(),date.getDate());d.setDate(d.getDate()+n);return d; };
  const monthStart = d => new Date(d.getFullYear(),d.getMonth(),1);
  const iso = d => d.toISOString();
  const pretty = (d, options) => d.toLocaleDateString('de-DE', options);
  const normalize = value => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('de').trim();

  // Localized visible UI strings. HA locale controls dates/weekday names automatically.
  const UI = {
    de: {
      plannerYear:'Planungsjahr',plannerMonth:'Monatsplan',plannerDay:'Tag bearbeiten',plannerEmpty:'Noch nicht eingetragen',plannerRemoveDay:'Diesen Tag löschen',plannerRemoveRepeat:'Wiederholung entfernen',plannerRemoveYear:'Jahresplan vollständig löschen',plannerRemoveYearConfirm:'Alle eigenen Schichten, Wiederholungen und Tageskorrekturen für {year} löschen? Andere Jahre und Google Kalender bleiben unverändert.',plannerRemoveDayConfirm:'Diesen einzelnen Tag aus dem eigenen Jahresplan entfernen? Eine bestehende Wiederholung wird an diesem Tag ausgenommen.',plannerYearInfo:'Dein Plan wird pro Kalenderjahr gespeichert. In neuen Jahren wird nichts aus dem Vorjahr übernommen.',plannerLegacy:'Vorhandene alte Zyklusdaten werden nur noch im jeweiligen Ursprungsjahr berücksichtigt.',plannerSaved:'Gespeichert – zurück zur Monatsplanung',plannerMonthPrev:'Vorheriger Monat',plannerMonthNext:'Nächster Monat',plannerRules:'Wiederholungen in diesem Jahr',plannerNoRules:'Noch keine Wiederholungen in diesem Jahr.',plannerRepeatRemoveConfirm:'Diese Wiederholung entfernen? Einzeln eingetragene Tage bleiben erhalten.',plannerPaint:'Schnellbelegung',plannerEditMode:'✎ Tag bearbeiten',plannerPaintHint:'Optional: Schicht auswählen und Tage direkt belegen. Für Wiederholungen und Zusatzzeiten „Tag bearbeiten“ wählen.',plannerManageInfo:'Die erste im Monatsplan angelegte Schicht aktiviert für dieses und künftige Jahre die manuelle Jahresplanung. Feiertage bleiben sichtbar, Google-Kalendertermine werden nicht verändert.',
      stepBack:'Schritt zurück',stepForward:'Schritt vor',
      daysAhead:'NÄCHSTE 7 TAGE', monthView:'MONATSANSICHT', yearView:'JAHRESANSICHT',
      week:'7 TAGE', month:'MONAT', year:'JAHR', today:'HEUTE', currentYear:'Aktuelles Jahr',
      upcoming:'NÄCHSTE SCHICHT', current:'AKTUELLE SCHICHT', editShift:'BEARBEITEN',
      editCurrent:'Aktuelle / nächste Schicht bearbeiten', selectDate:'Datum auswählen',
      openDate:'Datum bearbeiten', datePicker:'Schicht zur Bearbeitung wählen',
      pickerInfo:'Öffne die aktuelle oder nächste Schicht oder wähle einen beliebigen Tag.',
      noShift:'Keine kommende Schicht gefunden', chooseCalendar:'Kalender wählen oder Demo ansehen',
      rhythm:'DEIN RHYTHMUS', defaultHint:'Eigene Schichten · flexible Zeiten · Jahreskalender',
      shiftRunning:'Schicht läuft', remaining:'verbleibend', nextDay:'+1 TAG',
      countdownUntil:'BIS SCHICHTBEGINN', countdownCompact:'BIS BEGINN', countdownUnknown:'KEINE ZEIT BEKANNT', countdownUnits:'STD : MIN', countdownNext:'BIS ZUR NÄCHSTEN SCHICHT', nextDayMarker:'↪ FOLGETAG', timeAxis:'24-STUNDEN-ACHSE', showTimeBars:'Zeitdarstellung',timeClean:'Dezente Schichtdauer (ohne Zeitbalken)',timeTimeline:'24-Stunden-Zeitachse (klassisch)',timeOff:'Keine zusätzliche Zeitanzeige',timeInherited:'Standardzeiten des Schichttyps · automatisch',timeManual:'Individuelle Tageszeiten',useProfileTimes:'Standardzeiten des Schichttyps übernehmen',
      loading:'KALENDER WIRD GELADEN', demoData:'DEMO · KEINE ECHTEN KALENDERDATEN',
      noCalendar:'KEIN KALENDER VERKNÜPFT', demo:'DEMO', ready:'SPEICHER AKTIV', local:'NUR ANSICHT',
      calendarReload:'Kalender neu laden', buildPlan:'Jahresplaner (Monate bearbeiten)',
      editProfiles:'Schichttypen und Zeitprofile', ownPlan:'EIGENER PLAN', dayCycle:'TAGE-RHYTHMUS',
      yearCalendar:'SCHICHTKALENDER', manuallyChanged:'Manuell geändert',
      none:'Keine Schicht', unknown:'Unbekannt', close:'Schließen', cancel:'Abbrechen', saveDay:'Tag speichern',
      dayEditor:'TAGES-EDITOR', dayChanged:'✦ Manuelle Korrektur aktiv.',
      dayHelp:'Kalender- und Standardzeiten können für diesen Tag überschrieben werden.',
      calendarEvents:'Kalender', noCalendarDay:'Kein Kalendereintrag für diesen Tag.',
      shiftType:'Schicht- / Freizeittyp', starts:'Beginn', ends:'Ende', note:'Notiz (optional)',
      notePlaceholder:'Freizeitkonto, Tausch, Sonderfall …', nextCalendarDay:'Schicht endet am nächsten Kalendertag',
      localOnly:'Die Korrektur wird nur in ShiftDeck gespeichert. Google Kalender bleibt unverändert.',
      removeCorrection:'Korrektur löschen', planBuilder:'DIENSTPLAN-EDITOR', buildOwnPlan:'Eigenen Dienstplan anlegen',
      planHelp:'Lege einen frei wiederholbaren Schichtrhythmus fest. Einzelne Tage können überschrieben werden. Google Kalender bleibt unverändert.',
      shiftSource:'Woher kommen die Schichten?', onlyCalendar:'Nur Kalender + manuelle Tage',
      onlyOwn:'Eigener Plan (ohne Kalender)', hybrid:'Eigener Plan + erkannte Kalenderschichten haben Vorrang',
      startDate:'Startdatum = erster Tag der Folge', shiftSequence:'SCHICHTFOLGE', days:'TAGE',
      emptySequence:'Noch keine Schichten in der Folge. Unten die erste hinzufügen.', day:'TAG',
      shiftAdd:'Schicht hinzufügen', addDay:'+ Tag', sequenceHint:'Folge aus Kürzeln oder Namen (mit Komma getrennt)',
      sequenceExample:'Beispiel: F, F, M, M, N, N, R, R', takeSequence:'Folge übernehmen', clearSequence:'Folge leeren',
      planTypesHelp:'Schichttypen und Standardzeiten zuerst über das Zahnrad anlegen. Einzelne Tage lassen sich später unabhängig ändern.',
      savePlan:'Dienstplan speichern', settingsCaption:'KONFIGURATION', typesTitle:'Schichttypen & Zeitprofile',
      settingsHelp:'Eigene Namen, Farben, Kalenderbegriffe und Standardzeiten. Tageskorrekturen haben immer Vorrang.',
      type:'TYP', remove:'Entfernen', name:'Name', short:'Kürzel', color:'Farbe',
      namePlaceholder:'Eigene Bezeichnung', auto:'Automatisch', calendarTerms:'Kalenderbegriffe (mit Komma getrennt)',
      calendarExample:'Früh,F,Frühdienst', defaultStart:'Standard-Beginn', defaultEnd:'Standard-Ende',
      addType:'+ Eigenen Typ anlegen', preferCalendar:'Kalenderzeiten bevorzugen, wenn vorhanden',
      preferenceInfo:'Aus: Eigene Zeitprofile haben Vorrang. An: Kalenderzeiten haben Vorrang. Manuelle Tageskorrekturen gelten immer.',
      calendarSource:'Kalenderquelle', notChosen:'Nicht gewählt – im HA-Karteneditor auswählbar',
      saveSettings:'Einstellungen speichern', noStorage:'Speicherintegration nicht aktiv. Die Anzeige funktioniert, Änderungen können nicht gespeichert werden.',
      unableStore:'Speichern nicht möglich: ShiftDeck-Integration aktivieren und Home Assistant neu starten.',
      failedSave:'Speichern fehlgeschlagen', conflict:'Bei Konflikt bitte die Seite neu laden.',
      calendarFailed:'Kalender konnte nicht geladen werden', invalidStart:'Bitte ein gültiges Startdatum eingeben.',
      planNeedsSteps:'Für einen eigenen Dienstplan mindestens einen Tag hinzufügen.',
      invalidSequence:'Ungültige Schichtfolge (maximal 366 Tage).', maxSteps:'Maximal 366 Tage pro Schichtfolge.',
      badToken:'Nicht eindeutiger oder unbekannter Schichttyp', checkTypes:'Bitte Namen und Kürzel prüfen.',
      enterSteps:'Bitte 1 bis 366 Schichttypen eingeben.', chooseType:'Bitte zuerst einen Schichttyp anlegen.',
      bothTimes:'Beginn und Ende müssen beide ausgefüllt oder beide leer sein.',
      typeInUse:'Dieser Typ wird im Dienstplan oder in Tageskorrekturen verwendet. Bitte zuerst die Zuordnung ändern.',
      removeTypeConfirm:'Typ entfernen?', invalidType:'Jeder Typ braucht einen Namen und eine gültige Farbe.',
      editorCalendar:'Kalender', noCalendarDemo:'Ohne Kalender / Demo', profileId:'Profilkennung (gemeinsame Einstellungen & Korrekturen)',
      profileHint:'Dieselbe Profilkennung verwendet gemeinsame Schichten und Korrekturen auf allen Dashboards.',
      startView:'Startansicht', demoOption:'Beispieldaten anzeigen, falls kein Kalender oder eigener Plan aktiv ist',
      editorHint:'Schichttypen, Begriffe und Arbeitszeiten bearbeitest du direkt auf der Karte mit dem Zahnrad.',
      configError:'Ungültige ShiftDeck-Konfiguration', goBack:'Zurück zum Jahreskalender',
      enterDate:'Bitte ein gültiges Datum auswählen.',
      repeatToggle:'Diese Schicht regelmäßig wiederholen',repeatEvery:'Wiederholen alle (Tage)',repeatForever:'Wird nur bis zum 31. Dezember dieses Jahres wiederholt.',
      repeatOnlyShift:'Die Wiederholung bleibt im gewählten Kalenderjahr. Zusatzzeiten und Notizen gelten nur für den ausgewählten Tag.',
      repeatGenerated:'Dieser Tag stammt aus einer Wiederholung. Du kannst ihn einzeln ändern oder die Serie über den Planeditor verwalten.',
      repeatRuleExists:'Für dieses Datum ist bereits eine Wiederholung angelegt. Änderungen werden auf die Serie angewendet.',
      repeatInvalid:'Bitte einen gültigen Wiederholungsabstand zwischen 1 und 3660 Tagen eingeben.',
      repeatManager:'JAHRESPLAN',repeatTitle:'Monat für Monat planen',repeatIntro:'Wähle direkt einen Tag im Monatskalender. Lege dort eine Schicht und bei Bedarf eine Wiederholung alle X Tage fest. Jedes neue Jahr beginnt ohne übernommene Schichten.',
      repeatNew:'Schicht für Datum anlegen',repeatExisting:'Eingetragene Wiederholungen',repeatNone:'Noch keine Wiederholungen angelegt.',
      repeatRemove:'Serie löschen',repeatEdit:'Starttag bearbeiten',repeatDeleteConfirm:'Diese Wiederholungsserie löschen? Bereits einzeln bearbeitete Tage bleiben erhalten.',
      repeatEveryShort:'alle',repeatAdvanced:'Erweiterte Zyklusplanung (optional)',repeatNoAuto:'Einmalige Tage und Wiederholungen werden ausschließlich für das ausgewählte Jahr erstellt. Andere Jahre bleiben unberührt.',
      extraToggle:'Zusätzliche Zeitbuchung',extraLabel:'Buchungsgrund',extraExample:'z. B. Ablösezeit',extraHours:'Dezimalstunden (+/−)',extraHoursHint:'0,25 h = 15 Minuten. Komma oder Punkt sind erlaubt. Stundenkonto auswählen. Bei bereits gebuchten Tagen übernimmt „Tag speichern“ die Zusatzzeit sofort. „Buchung aktualisieren“ speichert und bucht den gesamten Tag in einem Schritt.',extraBadValue:'Bitte gültige Dezimalstunden zwischen −1000 und +1000 eingeben (maximal 4 Nachkommastellen).',extraMissingName:'Bitte einen Buchungsgrund eintragen.',
      planSelectColor:'Schicht für die Tagesauswahl',planChooseHint:'Schicht oben auswählen und anschließend die gewünschten Tage anklicken. Jeder Tag lässt sich einzeln ändern.',
      planLengthHelp:'Wie viele Tage umfasst eine vollständige Schichtfolge, bevor sie wieder bei Tag 1 beginnt? Frei wählbar von 1 bis 366 Tagen.',
      cycleResize:'Tage anlegen / Länge übernehmen',cycleFillExplicit:'Vorhandene Folge wiederholen',cycleRepeatHelp:'Optional: Eine bereits eingegebene kurze Folge bis zur gewählten Zykluslänge wiederholen. Nur verwenden, wenn dieses Muster wirklich stimmt.',
      planMissingDays:'Bitte alle Tage des Zyklus mit einer Schicht oder einem freien Tag belegen.',planLengthMismatch:'Die eingestellte Zykluslänge stimmt nicht mit der angelegten Anzahl Tage überein. Erst „Tage anlegen / Länge übernehmen“ wählen.',
      planSavedStatus:'Dienstplan gespeichert',planUnassigned:'Noch nicht zugeordnet',planDefined:'zugeordnete Tage',planReadOnly:'Jeder gewählte Schichttyp übernimmt automatisch seine Standardzeiten.',
      newTypeHere:'Neuen Schichttyp anlegen',createType:'Schichttyp speichern',newTypeHelp:'Ein neuer Typ wird sofort im gemeinsamen ShiftDeck-Profil gespeichert. Den ausgewählten Tag danach separat speichern.',invalidNewName:'Bitte einen Namen für die neue Schicht eingeben.',tooManyTypes:'Maximal 100 Schichttypen möglich.',typeCreated:'Neuer Schichttyp gespeichert. Bitte den Tag noch speichern.',extraBadge:'Zusatzzeit',planYear:'Planungsjahr',planYearHint:'Wähle zum Beispiel 2027. Neue Jahrespläne beginnen leer und werden erst nach deinem Speichern aktiviert. Ältere Pläne bleiben erhalten.',repeatLength:'Wiederholungszyklus in Tagen',fillCycle:'Vorhandene Folge wiederholen',fillHelp:'Optional: Nur benutzen, wenn sich deine bereits eingegebene Folge tatsächlich so oft wiederholt.',yearPreview:'Nach dem Speichern direkt das ausgewählte Jahr anzeigen',holidayCalendar:'Feiertagskalender',holidaySelect:'Kein Feiertagskalender',holidayHint:'Für internationale Feiertage die offizielle Integration „Holiday“ mit Land und Region einrichten, dann den erzeugten Kalender hier auswählen. Feiertage ersetzen keine Schichten.',holidayTitle:'Feiertag',yearSaved:'Jahresplan gespeichert',badYear:'Bitte ein gültiges Planungsjahr (2020–2100) eingeben.',cycleCountBad:'Bitte eine Zykluslänge zwischen 1 und 366 Tagen eingeben.',noStepsFill:'Zuerst mindestens einen Tag der Schichtfolge hinzufügen.'
    },
    en: {
      stepBack:'Move left',stepForward:'Move right',
      plannerYear:'Planning year',plannerMonth:'Monthly plan',plannerDay:'Edit day',plannerEmpty:'Not assigned',plannerRemoveDay:'Delete this day',plannerRemoveRepeat:'Remove recurrence',plannerRemoveYear:'Delete entire yearly plan',plannerRemoveYearConfirm:'Delete all custom shifts, recurrences and daily changes for {year}? Other years and Google Calendar stay unchanged.',plannerRemoveDayConfirm:'Remove this day from the yearly plan? It will also be excluded from an existing recurring shift.',plannerYearInfo:'Plans are stored separately for each calendar year. New years do not inherit last year’s shifts.',plannerLegacy:'Legacy cycles apply only within their original year.',plannerSaved:'Saved – back to monthly planner',plannerMonthPrev:'Previous month',plannerMonthNext:'Next month',plannerRules:'Recurrences in this year',plannerNoRules:'No recurring shifts for this year.',plannerRepeatRemoveConfirm:'Remove this recurrence? Individually assigned days remain.',plannerPaint:'Quick assignment',plannerEditMode:'✎ Edit day',plannerPaintHint:'Optional: choose a shift and click dates to assign it instantly. To add recurrences or extra hours, choose “Edit day”.',plannerManageInfo:'The first shift saved from the monthly planner activates manual yearly planning for this and following years. Public holidays remain visible; Google Calendar is never modified.',
      daysAhead:'NEXT 7 DAYS', monthView:'MONTH VIEW', yearView:'YEAR VIEW',week:'7 DAYS',month:'MONTH',year:'YEAR',today:'TODAY',currentYear:'Current year',
      upcoming:'NEXT SHIFT',current:'CURRENT SHIFT',editShift:'EDIT SHIFT',editCurrent:'Edit current / next shift',
      selectDate:'Select date',openDate:'Edit date',datePicker:'Select a shift to edit',
      pickerInfo:'Open your current or next shift or choose any date.',noShift:'No upcoming shift found',
      chooseCalendar:'Choose a calendar or view demo',rhythm:'YOUR RHYTHM',defaultHint:'Custom shifts · flexible times · yearly calendar',
      shiftRunning:'Shift in progress',remaining:'remaining',nextDay:'+1 DAY',
      countdownUntil:'UNTIL SHIFT START',countdownCompact:'STARTS IN',countdownUnknown:'NO TIME KNOWN',countdownUnits:'HRS : MIN',countdownNext:'UNTIL NEXT SHIFT',nextDayMarker:'↪ NEXT DAY',timeAxis:'24-HOUR TIMELINE',showTimeBars:'Time display',timeClean:'Subtle shift duration (no timeline)',timeTimeline:'24-hour timeline (classic)',timeOff:'No additional time display',timeInherited:'Shift type default times · automatic',timeManual:'Custom hours for this day',useProfileTimes:'Use shift type default times',loading:'LOADING CALENDAR',
      demoData:'DEMO · NOT REAL CALENDAR DATA',noCalendar:'NO CALENDAR CONNECTED',demo:'DEMO',ready:'STORAGE CONNECTED',local:'VIEW ONLY',
      calendarReload:'Refresh calendar',buildPlan:'Plan shifts and recurrences',editProfiles:'Shift types and time profiles',
      ownPlan:'CUSTOM PLAN',dayCycle:'DAY CYCLE',yearCalendar:'SHIFT CALENDAR',manuallyChanged:'Manually changed',
      none:'No shift',unknown:'Unknown',close:'Close',cancel:'Cancel',saveDay:'Save day',dayEditor:'DAY EDITOR',
      dayChanged:'✦ Manual override active.',dayHelp:'Calendar and default times can be overridden for this day.',
      calendarEvents:'Calendar',noCalendarDay:'No calendar entry for this day.',shiftType:'Shift / leave type',
      starts:'Starts',ends:'Ends',note:'Note (optional)',notePlaceholder:'Leave, swap, special event …',
      nextCalendarDay:'Shift ends on the next day',localOnly:'Only stored in ShiftDeck. Google Calendar is never changed.',
      removeCorrection:'Delete override',planBuilder:'SHIFT PLAN EDITOR',buildOwnPlan:'Create your own shift plan',
      planHelp:'Set up a repeating shift cycle. Override individual days when needed. Google Calendar stays unchanged.',
      shiftSource:'Where do shifts come from?',onlyCalendar:'Calendar + manual days only',onlyOwn:'Custom plan (no calendar)',
      hybrid:'Custom plan + recognized calendar shifts take priority',startDate:'Start date = first day of cycle',
      shiftSequence:'SHIFT SEQUENCE',days:'DAYS',emptySequence:'No shifts in sequence yet. Add the first below.',day:'DAY',
      shiftAdd:'Add shift',addDay:'+ Day',sequenceHint:'Sequence of abbreviations or names (comma separated)',
      sequenceExample:'Example: F, F, M, M, N, N, R, R',takeSequence:'Import sequence',clearSequence:'Clear sequence',
      planTypesHelp:'Set up shift types and default times in settings first. Individual days can be overridden later.',
      savePlan:'Save plan',settingsCaption:'CONFIGURATION',typesTitle:'Shift types & time profiles',
      settingsHelp:'Custom names, colors, calendar keywords and default times. Daily overrides always win.',
      type:'TYPE',remove:'Remove',name:'Name',short:'Short',color:'Color',namePlaceholder:'Custom name',
      auto:'Automatic',calendarTerms:'Calendar keywords (comma separated)',calendarExample:'Early,E,Early shift',
      defaultStart:'Default start',defaultEnd:'Default end',addType:'+ Add custom type',
      preferCalendar:'Prefer calendar times when available',
      preferenceInfo:'Off: custom time profiles first. On: calendar times first. Daily overrides always win.',
      calendarSource:'Calendar source',notChosen:'Not selected – choose in HA card editor',saveSettings:'Save settings',
      noStorage:'Storage integration inactive. Display works, changes cannot be saved.',
      unableStore:'Unable to save: enable ShiftDeck integration and restart Home Assistant.',
      failedSave:'Save failed',conflict:'On conflicts, reload the page.',calendarFailed:'Could not load calendar',
      invalidStart:'Enter a valid start date.',planNeedsSteps:'A custom plan needs at least one day in the cycle.',
      invalidSequence:'Invalid shift sequence (max 366 days).',maxSteps:'Maximum 366 days per shift cycle.',
      badToken:'Unknown or ambiguous shift type',checkTypes:'Check names and abbreviations.',
      enterSteps:'Enter 1–366 shift types.',chooseType:'Create a shift type first.',
      bothTimes:'Start and end must both be set or both empty.',typeInUse:'This type is in use. Reassign existing days or cycle steps first.',
      removeTypeConfirm:'Remove type?',invalidType:'Every type needs a name and valid color.',
      editorCalendar:'Calendar',noCalendarDemo:'No calendar / demo',profileId:'Profile ID (shared settings and overrides)',
      profileHint:'The same profile ID shares shift types and day overrides across dashboards.',
      startView:'Initial view',demoOption:'Show sample data when no calendar or custom plan is active',
      editorHint:'Edit shift types, keywords and working hours using the card settings icon.',
      configError:'Invalid ShiftDeck configuration',goBack:'Back to yearly calendar',
      enterDate:'Please choose a valid date.',
      repeatToggle:'Repeat this shift',repeatEvery:'Repeat every (days)',repeatForever:'Repeats only until December 31 of this year.',
      repeatOnlyShift:'Repeats only within the selected calendar year. Extra hours and notes stay on the selected day.',
      repeatGenerated:'This shift comes from a recurring rule. Edit this day or manage the series in the schedule editor.',
      repeatRuleExists:'A recurring rule starts on this day. Changes here update the series.',
      repeatInvalid:'Choose a valid interval between 1 and 3660 days.',
      repeatManager:'YEARLY SHIFT PLAN',repeatTitle:'Plan month by month',repeatIntro:'Click a day in the monthly calendar to assign a shift and optionally repeat it every X days. New years do not inherit shifts.',
      repeatNew:'Add shift on date',repeatExisting:'Saved recurring shifts',repeatNone:'No recurring shifts yet.',
      repeatRemove:'Delete series',repeatEdit:'Edit starting day',repeatDeleteConfirm:'Delete this recurring series? Individually edited days are kept.',
      repeatEveryShort:'every',repeatAdvanced:'Advanced cycle planning (optional)',repeatNoAuto:'Shifts and repetitions are created only for the selected year. Other years stay unchanged.',
      extraToggle:'Additional time entry',extraLabel:'Entry reason',extraExample:'e.g. handover time',extraHours:'Decimal hours (+/−)',extraHoursHint:'0.25 h = 15 minutes. Comma or dot allowed. Assign an hours account. Saving an already posted day updates extra time immediately. Updating the posting saves and posts the entire day in one step.',extraBadValue:'Enter decimal hours from −1000 to +1000 (up to 4 decimal digits).',extraMissingName:'Enter a reason for the entry.',
      planSelectColor:'Shift to assign',planChooseHint:'Choose a shift above, then click the days to assign it. Every day can be adjusted separately.',
      planLengthHelp:'How many days are in one complete shift cycle before it restarts at day 1? Any length from 1 to 366 days.',
      cycleResize:'Create days / apply length',cycleFillExplicit:'Repeat existing sequence',cycleRepeatHelp:'Optional: Repeat an existing short sequence up to the chosen cycle length. Use only if the pattern is truly correct.',
      planMissingDays:'Assign a shift or day off to every day in the cycle.',planLengthMismatch:'The configured cycle length does not match the number of days. First select “Create days / apply length”.',
      planSavedStatus:'Shift plan saved',planUnassigned:'Not yet assigned',planDefined:'assigned days',planReadOnly:'Shift time defaults are inherited automatically.',
      newTypeHere:'Create a new shift type',createType:'Save shift type',newTypeHelp:'The new type is immediately saved in the shared ShiftDeck profile. Save the selected day separately afterwards.',invalidNewName:'Please provide a name for the new shift.',tooManyTypes:'A maximum of 100 shift types is supported.',typeCreated:'Shift type saved. Please save the day next.',extraBadge:'Additional time',planYear:'Planning year',planYearHint:'New plan applies from the selected year onward; older plans are kept.',repeatLength:'Repeat cycle (days)',fillCycle:'Repeat existing sequence',fillHelp:'Optional: Only use if the sequence really repeats in this pattern.',yearPreview:'Show selected year after saving',holidayCalendar:'Public holiday calendar',holidaySelect:'No holiday calendar',holidayHint:'Set up the official Holiday integration with country and region, then select its calendar here. Holidays never replace shifts.',holidayTitle:'Holiday',yearSaved:'Year plan saved',badYear:'Select a valid planning year (2020–2100).',cycleCountBad:'Choose a cycle length from 1 to 366 days.',noStepsFill:'Add at least one shift day first.'
    }
  };
  const DEFAULT_TYPES = [
    {id:'f',name:'Frühschicht',short:'F',color:'#4dd8fa',match:'Früh,Frueh,Frühschicht,F',start:'',end:''},
    {id:'m',name:'Mittagschicht',short:'M',color:'#ffbc65',match:'Mittag,Spät,Spaet,Mittagschicht,M',start:'',end:''},
    {id:'n',name:'Nachtschicht',short:'N',color:'#bb96ff',match:'Nacht,Nachtschicht,N',start:'',end:''},
    {id:'r',name:'Ruhetag',short:'R',color:'#76869f',match:'Ruhe,Ruhetag,Frei',start:'',end:''},
    {id:'u',name:'Urlaub',short:'U',color:'#5ee3b5',match:'Urlaub',start:'',end:''}
  ];
  const fresh = () => ({revision:0,types:structuredClone(DEFAULT_TYPES),settings:{prefer_calendar:false,holiday_calendar:''},overrides:{},repeat_rules:[],cycle:{mode:'calendar',anchor:'',steps:[]},plans:{},finance:{accounts:[],rules:[],entries:[],confirmations:{}}});
  const validDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v||'') && !Number.isNaN(fromKey(v).getTime()) && dkey(fromKey(v)) === v;
  const dayUTC = dateKey => Date.UTC(+dateKey.slice(0,4),+dateKey.slice(5,7)-1,+dateKey.slice(8,10))/86400000;
  const autoShort = name => {const words=String(name||'').trim().split(/\s+/).filter(Boolean);return words.length>1?words.map(w=>w[0]).join('').slice(0,4).toLocaleUpperCase('de'):words[0]?.slice(0,3).toLocaleUpperCase('de')||'?';};
  const visibleShort = t => !t?'?':(!t.short|| (t.short.toUpperCase()==='NEU' && t.name!=='Neuer Typ'))?autoShort(t.name):t.short;
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const parseDecimalHours = raw => {
    const txt=String(raw??'').trim();
    if(!/^[+-]?(?:\d{1,4})(?:[.,]\d{1,4})?$/.test(txt))return null;
    const n=Number(txt.replace(',','.'));
    return Number.isFinite(n)&&Math.abs(n)<=1000 ? n : null;
  };
  const extraDisplay = (extra,locale='de-DE') => {
    if(!extra || typeof extra.hours!=='number')return '';
    const n=extra.hours;
    return `${n>0?'+':''}${n.toLocaleString(locale,{maximumFractionDigits:4})} h`;
  };
  const timeMins = t => {if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t||''))return null;const [h,m]=t.split(':').map(Number);return h*60+m;};
  const eventValue = value => value && typeof value==='object' ? (value.dateTime || value.date || '') : (value || '');
  const dateOnly = value => /^\d{4}-\d{2}-\d{2}$/.test(eventValue(value));
  const eventLocalDate = val => {const v=eventValue(val);return dateOnly(val) ? fromKey(v) : new Date(v);};
  const eventClock = val => {const v=eventValue(val);if(!v || dateOnly(val))return '';const d=new Date(v);return Number.isNaN(d.getTime()) ? '' : `${pad(d.getHours())}:${pad(d.getMinutes())}`;};
  const css = `

  /* v1.3: single, spacious shift-type workspace */
  .dialog.shift-workspace{width:min(1140px,calc(100vw - 30px));height:min(88vh,880px);max-height:88vh;display:flex;flex-direction:column;overflow:hidden;padding:0}
  .shift-workspace .dlghead{flex:0 0 auto;padding:19px 24px 13px;margin:0;border-bottom:1px solid #30465e}
  .shift-workspace-layout{display:grid;grid-template-columns:minmax(220px,30%) minmax(0,1fr);min-height:0;flex:1;overflow:hidden}
  .shift-sidebar{overflow:auto;min-width:0;padding:17px 12px 22px;background:#0d1a2c;border-right:1px solid #30465e}
  .shift-list{display:flex;flex-direction:column;gap:6px;margin:11px 0 14px}
  .shift-pick{width:100%;display:flex;align-items:center;gap:11px;border:1px solid transparent;background:#142538;color:#d0dfec;border-radius:12px;text-align:left;padding:12px;font-size:13px;min-width:0}
  .shift-pick:hover{background:#1c334a}.shift-pick.active{border-color:#56dcd3;background:#173640;box-shadow:inset 3px 0 #5de9db}
  .shift-pick .shift-pip{width:11px;height:11px;flex-shrink:0;border-radius:4px}.shift-pick .shift-text{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
  .shift-fields{overflow-y:auto;min-width:0;padding:20px 26px 30px;display:flex;flex-direction:column;gap:17px}
  .shift-section{border:0;border-bottom:1px solid #2e4357;padding-bottom:17px;margin:0}
  .shift-section:last-child{border-bottom:0}
  .shift-section-title{color:#72dedc;font-size:10px;font-weight:850;text-transform:uppercase;letter-spacing:.15em;margin:0 0 12px}
  .shift-fields-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .shift-fields .field,.shift-sidebar .field{min-width:0}.shift-fields .field label{display:block;font-size:11px;color:#a3c4d3;line-height:1.35;margin:0 0 6px;letter-spacing:0;white-space:normal}
  .shift-fields .field input,.shift-fields .field select{width:100%;min-width:0}
  .shift-workspace .shift-actions{flex:0 0 auto;padding:12px 24px;display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid #355069;background:#0c192a}
  .shift-actions .actions{margin:0;padding:0;display:flex;gap:8px}
  .shift-workspace .alert{margin:8px 24px}
  .shift-compact-help{font-size:11px;color:#8eabbd;line-height:1.5;margin-top:7px}
  .shift-radio{display:flex;flex-wrap:wrap;gap:8px}.shift-radio label{display:flex;align-items:center;gap:6px;cursor:pointer;color:#cadbe6;font-size:12px;border-radius:9px;background:#152a3f;border:1px solid #314a60;padding:8px 10px}
  .shift-radio label:has(input:checked){border-color:#51d6c8;background:#153b42}
  @media(max-width:690px){.dialog.shift-workspace{height:96vh;max-height:96vh;width:calc(100vw - 10px)}.shift-workspace-layout{grid-template-columns:1fr;grid-template-rows:auto 1fr}.shift-sidebar{overflow-x:auto;overflow-y:hidden;padding:9px;border-right:0;border-bottom:1px solid #30465e}.shift-list{flex-direction:row;overflow-x:auto;margin:6px 0}.shift-pick{width:auto;flex-shrink:0;max-width:180px}.shift-sidebar .smallhelp{display:none}.shift-fields{padding:15px}.shift-fields-grid{grid-template-columns:1fr}.shift-workspace .dlghead{padding:12px 15px}.shift-workspace .shift-actions{padding:10px 12px}}

  :host{display:block;color:#eaf4fb;--sd-cyan:#5ae6e0;--sd-bg:#090e19;font-family:Inter,ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}
  *{box-sizing:border-box}button,input,select{font:inherit}button{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #62f8e0;outline-offset:2px}

  .dialog.stats-dialog{width:min(960px,96vw);max-height:93vh;overflow-y:auto}.stats-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:16px 0}.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:14px 0}.stat-tile{min-width:0;border-radius:15px;border:1px solid #354e65;background:linear-gradient(140deg,#182c41,#122033);padding:16px}.stat-tile strong{display:block;font-size:clamp(20px,2.5vw,30px);line-height:1.25;color:#80f5e5;font-variant-numeric:tabular-nums}.stat-tile small{color:#95acc1;display:block;margin-bottom:8px}.stat-meter{height:5px;border-radius:10px;background:#293b4c;margin-top:12px;overflow:hidden}.stat-meter+small{margin-top:12px}.stat-meter i{display:block;height:100%;background:linear-gradient(90deg,#4c9dbd,#6ef1ce)}.stat-entry{padding:13px;background:#17283b;border:1px solid #304d65;border-radius:13px;margin:9px 0}.stat-entry .formgrid{margin-top:9px}.stats-table{width:100%;border-collapse:collapse;font-size:12px}.stats-table td,.stats-table th{padding:9px 7px;border-bottom:1px solid #314353;text-align:left;vertical-align:middle}.stats-table th{color:#9ab3ca;font-size:10px;text-transform:uppercase;letter-spacing:.09em}.stat-scroll{max-height:330px;overflow:auto}.stats-numeric{color:#78e4d2;font-variant-numeric:tabular-nums}.stats-help{font-size:11px;line-height:1.5;color:#9db0c2;margin:10px 0}.stat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.stat-head input{font:inherit;color:#eafafa;background:#0f2538;border:1px solid #40647c;padding:7px 10px;border-radius:9px;font-variant-numeric:tabular-nums}.account-booking{background:#132a35;border:1px solid #316f75;border-radius:12px;padding:12px;margin:12px 0}.stats-empty{padding:20px;border:1px dashed #345268;border-radius:14px;text-align:center;color:#9db4c8}
  @media(max-width:570px){.dialog.stats-dialog{width:98vw}.stats-table{font-size:10px}.stats-table td,.stats-table th{padding:7px 3px}.stat-entry .formgrid{grid-template-columns:1fr}}

  .shell{position:relative;isolation:isolate;overflow:hidden;border-radius:25px;background:radial-gradient(ellipse at 78% -18%,rgba(48,135,155,.24),transparent 52%),radial-gradient(ellipse at 2% 90%,rgba(100,65,170,.16),transparent 48%),linear-gradient(135deg,#121c2b,#080e18 58%,#0b1220);border:1px solid rgba(123,184,216,.25);box-shadow:0 22px 58px rgba(0,0,0,.36),inset 0 1px 0 #ffffff12;min-height:300px;padding:23px}
  .shell:before{content:'';position:absolute;pointer-events:none;inset:0;background:repeating-linear-gradient(90deg,transparent 0 53px,rgba(122,185,211,.026) 54px,transparent 55px);z-index:-1}
  .shell:after{content:'';pointer-events:none;position:absolute;right:-80px;top:-135px;width:340px;height:340px;border:1px solid #52e7dd16;border-radius:50%;box-shadow:0 0 0 45px #52e7dd07,0 0 0 98px #52e7dd04;z-index:-1}
  .head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}.brand{display:flex;align-items:center;gap:12px}.brandmark{position:relative;display:grid;place-items:center;width:38px;height:38px;border:1px solid #54dfd48a;border-radius:12px;box-shadow:0 0 16px #3fe3d42f,inset 0 0 16px #3fe3d421}.brandmark svg{width:25px;height:25px}
  .brandtitle{font-size:19px;line-height:1;letter-spacing:.18em;font-weight:850;color:#f4faff}.brandtitle em{font-weight:350;font-style:normal;color:#57e8df}.micro{font-size:9px;letter-spacing:.22em;text-transform:uppercase;color:#89a0b7;font-weight:750}.topright{display:flex;gap:8px;align-items:center}.pill{padding:6px 9px;font-size:10px;border:1px solid #2c4758;border-radius:20px;color:#a0c1c9;background:#0d2330a6;white-space:nowrap}.ico{display:grid;place-items:center;border:1px solid #50627c70;border-radius:10px;width:41px;height:41px;min-width:41px;font-size:18px;cursor:pointer;background:#19253a;color:#bcd8e6}.ico:hover,.tab:hover{border-color:#5be9dd;color:#fff}
  .hero{display:grid;grid-template-columns:minmax(0,1fr) 180px;min-height:178px;align-items:center;position:relative;border-radius:19px;background:linear-gradient(118deg,rgba(25,43,60,.88),rgba(11,20,33,.7));border:1px solid #4e748d45;padding:20px 22px;overflow:hidden;margin-bottom:18px}
  .hero:before{content:'';position:absolute;left:0;top:20px;bottom:20px;width:3px;border-radius:5px;background:var(--accent,#65dbf0);box-shadow:0 0 18px var(--accent,#65dbf0)}
  .eyebrow{letter-spacing:.23em;font-weight:800;font-size:10px;color:#9ab1c7}.big{font-size:clamp(27px,4.7vw,43px);font-weight:850;letter-spacing:-.045em;line-height:1.15;margin:9px 0 7px;color:#f3faff}.big .secondary{font-weight:350;color:#8bacbd}.timing{font-size:14px;letter-spacing:.03em;color:var(--accent,#8cd0e9);font-weight:700}.hint{font-size:11px;color:#859bb0;margin-top:11px;line-height:1.5}
  .orbit{position:relative;display:grid;place-items:center;justify-self:center;width:154px;height:154px}.dial{position:absolute;inset:7px;border-radius:50%;background:conic-gradient(from -90deg,var(--accent,#5ae6e0) 0 var(--progress,0%),#355062 0 100%);mask:radial-gradient(circle,transparent 59%,#000 61%);-webkit-mask:radial-gradient(circle,transparent 59%,#000 61%);filter:drop-shadow(0 0 8px var(--accent,#5ae6e0))}.orbit:before{content:'';position:absolute;inset:0;border:1px dashed #6c9bb347;border-radius:50%;animation:slowspin 55s linear infinite}.orbtxt{text-align:center}.orbtxt strong{display:block;font-size:29px;letter-spacing:-.07em}.orbtxt span{font-size:9px;letter-spacing:.18em;color:#7fa3b8;text-transform:uppercase}@keyframes slowspin{to{transform:rotate(360deg)}}
  .toolbar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}.secttitle{font-size:12px;font-weight:800;letter-spacing:.16em;color:#bed7e5}.seg{display:flex;gap:3px;background:#152234;border:1px solid #3b53654f;border-radius:12px;padding:4px}.tab{background:transparent;border:1px solid transparent;color:#8199ac;border-radius:8px;font-size:11px;font-weight:750;padding:7px 10px;white-space:nowrap}.tab.selected{color:#051820;background:#63e1d5;box-shadow:0 0 18px #49d9ca2e}
  .week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}.daycard{position:relative;min-width:0;overflow:hidden;text-align:left;background:linear-gradient(155deg,#1b293e,#121d2b);border:1px solid #344b5e;border-radius:15px;padding:12px 8px 9px;color:#eaf4fa;transition:transform .2s,border-color .2s,box-shadow .2s}.daycard:hover{transform:translateY(-4px);border-color:var(--accent,#57cdd8);box-shadow:0 7px 25px #0006}.daycard.today{border-color:#67e5d9;box-shadow:inset 0 0 0 1px #67e5d94b,0 0 21px #41e3d017}.daycard:before{content:'';position:absolute;inset:0 0 auto;height:2px;background:var(--accent,#617586)}.weekday{font-size:9px;letter-spacing:.17em;color:#829bb0;font-weight:700}.datenum{font-size:26px;font-weight:800;letter-spacing:-.07em;margin:4px 0 8px;line-height:1}.shiftcode{display:block;font-size:18px;font-weight:850;color:var(--accent,#8da0ae);letter-spacing:-.04em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.shifttime{display:block;font-size:10px;white-space:nowrap;color:#b5c6d5;margin:4px 0} .track{height:16px;margin:10px 0 0;border-radius:5px;background:linear-gradient(180deg,#0b1926,#152639);position:relative;border:1px solid #334a6070;overflow:hidden}
  .track:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(25% - 1px),#83a4b035 calc(25% - 1px) 25%);pointer-events:none}
  .bar{position:absolute;top:4px;height:6px;border-radius:3px;background:var(--accent,#60788a);box-shadow:0 0 10px var(--accent,#60788a);opacity:.9}
  .track-next{opacity:.68;background:repeating-linear-gradient(90deg,var(--accent,#60788a) 0 6px,transparent 6px 9px)}
  .track-labels{display:flex;justify-content:space-between;color:#819bb3;font-size:8px;font-variant-numeric:tabular-nums;margin:4px 0 0;letter-spacing:-.04em}
  .track-overnight{display:block;color:#c2a7f6;font-size:9px;font-weight:750;letter-spacing:.01em;margin-top:3px}
  .track-empty{border-style:dashed;opacity:.48}
  .time-capsule{display:inline-flex;align-items:center;gap:5px;align-self:flex-start;font-size:10px;line-height:1.2;margin-top:8px;color:#d0e3ef;background:linear-gradient(95deg,#20354a,#15283a);border:1px solid #3a566c;border-radius:7px;padding:5px 7px;font-weight:750;white-space:nowrap;box-shadow:inset 2px 0 0 var(--accent,#67d6e1)}
  .time-capsule .capsule-icon{font-size:12px;color:var(--accent,#67d6e1)}
  .time-capsule .overnight-icon{color:#c9b4ff;font-size:10px}
  .profile-time-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 13px}
  .profile-time-note{font-size:11px;color:#8ccfc8}
  .reset-profile-time{border:1px solid #3b807e;background:#173b41;color:#91f5e8;border-radius:8px;padding:5px 8px;font-size:11px;font-weight:700}
  .reset-profile-time:hover{background:#205155}

  .orbit-clock{display:flex;align-items:center;flex-direction:column;justify-content:center;gap:4px;position:relative;z-index:1;padding:12px;text-align:center}
  .orbtxt .count-value{display:block;font-size:32px;font-variant-numeric:tabular-nums;letter-spacing:-.05em;line-height:1.1;color:#f1fdff;text-shadow:0 0 17px #58c9d444}
  .orbtxt .count-units{display:block;color:#9ab5c8;font-size:9px;font-weight:800;letter-spacing:.1em}
  .orbtxt .count-label{display:block;color:#80dcd6;font-size:9px;line-height:1.3;letter-spacing:.07em;max-width:104px;white-space:normal}.orbtxt .count-label-short{display:none}
  .no-bars .track,.no-bars .track-labels,.no-bars .track-overnight{display:none}
.indicator{position:absolute;right:8px;top:12px;color:#77e7e0;font-size:12px}.muted{color:#8294a7}.label{font-size:9px;color:#7c93a8;letter-spacing:.1em;text-transform:uppercase}
  .footer{display:flex;justify-content:space-between;align-items:center;margin-top:15px;gap:12px;flex-wrap:wrap}.legend{display:flex;gap:13px;flex-wrap:wrap}.leg{display:flex;align-items:center;gap:5px;font-size:10px;color:#96aabd}.dot{width:7px;height:7px;border-radius:2px;background:var(--accent);box-shadow:0 0 8px var(--accent)}.footnote{font-size:10px;color:#7088a2}
  .navrow{display:flex;align-items:center;justify-content:space-between;margin:10px 0 16px;gap:8px}.year-nav{display:flex;align-items:center;justify-content:center;gap:12px;min-width:0;flex:1}.year-nav b{white-space:nowrap}.year-today{white-space:nowrap;flex-shrink:0;font-size:11px}.navrow b{letter-spacing:.04em}.navbtn{padding:6px 12px;background:#1c2d40;border:1px solid #3e5c6e;color:#c1e1ea;border-radius:9px}.navbtn:hover{background:#24465a}
  .monthgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.mcell{min-height:76px;min-width:0;border:1px solid #33485e;background:#142133bd;color:#e5eef6;border-radius:10px;text-align:left;padding:7px;position:relative;overflow:hidden}.mcell.off{opacity:.35}.mcell:hover,.yearcell:hover{border-color:#5de3d8}.mcell.now{border-color:#61e1d7}.mnum{font-size:11px;font-weight:750}.mcode{display:block;margin-top:7px;font-size:11px;font-weight:800;color:var(--accent,#7f92a7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mline{height:3px;width:70%;background:var(--accent,#526d87);border-radius:5px;margin-top:6px}
  .year{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:11px}.ym{background:#132134b3;border:1px solid #395066b0;border-radius:13px;padding:12px;min-width:0}.ymhead{font-size:11px;font-weight:800;color:#c4d7e3;letter-spacing:.1em;margin-bottom:9px}.ygrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.yday{aspect-ratio:1;min-width:0;border:1px solid #31495c;border-radius:3px;background:#203041;color:transparent;padding:0;min-height:5px}.yday.blank{opacity:0;pointer-events:none}.yday.now{outline:1px solid #fff;outline-offset:1px}.yday[style]{background:var(--accent);border-color:transparent;opacity:.91}
  .alert{padding:10px 12px;border:1px solid #c7866688;background:#442b2880;color:#ffcead;border-radius:10px;font-size:12px;line-height:1.5;margin-bottom:12px}.help{font-size:12px;line-height:1.6;color:#a0b1c2;background:#1b2b3d;padding:12px;border-radius:12px}
  .veil{position:fixed;inset:0;z-index:9000;background:#02060ad9;display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(8px)}.dialog{width:min(620px,100%);max-height:min(90vh,850px);overflow:auto;background:linear-gradient(145deg,#192b40,#0c1422);border:1px solid #56849a;border-radius:19px;box-shadow:0 22px 90px #000c;padding:22px;color:#eaf4fb}.dlghead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:18px}.dlgtitle{font-size:21px;font-weight:800;letter-spacing:-.03em}.formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.field{display:flex;flex-direction:column;gap:7px;min-width:0;margin-bottom:12px}.field label{font-size:10px;letter-spacing:.11em;color:#9cb5c9;font-weight:700;text-transform:uppercase}.field input,.field select{color:#e8f6ff;background:#101f30;border:1px solid #436074;border-radius:9px;padding:10px;min-width:0;max-width:100%;height:39px}.field input[type=color]{padding:3px;min-width:55px}.field input[type=checkbox]{height:auto;accent-color:#50ded3}.field option{background:#182a3d}.actions{display:flex;gap:10px;justify-content:flex-end;margin-top:15px;flex-wrap:wrap}.action{border:1px solid #436c7f;border-radius:10px;background:#24374b;color:#dbf4fa;padding:10px 14px;font-weight:750;font-size:12px}.action.primary{color:#082127;background:#59dcd3;border-color:#59dcd3}.action.danger{color:#ffbdb2;border-color:#8e5550;background:#4a292c}.action:hover{filter:brightness(1.16)}.types{display:flex;flex-direction:column;gap:12px}.typeitem{border:1px solid #385064;padding:12px;border-radius:11px;background:#152338}.typehead{display:flex;justify-content:space-between;align-items:center;gap:7px;margin-bottom:10px}.typefields{display:grid;grid-template-columns:minmax(0,2fr) 75px 62px;gap:9px}.smallhelp{font-size:10px;color:#8ca5b6;line-height:1.5}.underlined{border-bottom:1px solid #4b6c7b;padding-bottom:12px;margin-bottom:12px}.settingsline{display:flex;gap:10px;align-items:center;color:#becfde;font-size:12px}.settingsline input{accent-color:#56d9d0}.source{font-size:10px;color:#91a6b6;overflow-wrap:anywhere}.badge{border:1px solid #3e6176;color:#69d9cf;border-radius:20px;padding:5px 9px;font-size:9px;font-weight:750;letter-spacing:.1em}
  /* 0.1.1: calendar readability, distinct today marker, own plan editor */
  .today-flag{display:inline-block;font-size:8px;font-weight:850;letter-spacing:.06em;background:#55efe2;color:#06222b;border-radius:4px;padding:2px 4px;white-space:nowrap}
  .today-dot{position:absolute;right:4px;top:4px;width:5px;height:5px;border-radius:50%;background:#66ffea;box-shadow:0 0 8px #44eada}
  .mcell.now{border:2px solid #55f2e3;box-shadow:inset 0 0 0 1px #55f2e355,0 0 16px #34cabd3b;background:#173c47}.mcell.now .mnum{color:#7cfff0}
  .shiftname{display:block;font-size:10px;color:#afc0d0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px;min-height:14px}
  .week .daycard.today .datenum{color:#83fff1}
  .year{grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
  .ym{padding:12px 11px 14px}.ymhead{display:flex;justify-content:space-between;align-items:center;font-size:13px;margin-bottom:11px}
  .yweek{font-size:8px;letter-spacing:0;color:#829bb0;text-align:center;font-weight:750;padding-bottom:3px}
  .ygrid{gap:3px}.yday{aspect-ratio:auto;min-height:32px;border-radius:6px;color:#bacbda;background:#19283a;padding:3px 1px;display:flex;flex-direction:column;align-items:center;justify-content:space-around;position:relative;gap:2px}
  .yday[style]{background:#19283a;border-color:#3b5165;opacity:1}.yday.blank{visibility:hidden;opacity:0}.yday .ynum{font-size:10px;line-height:12px;font-weight:750;color:#d5e3ef}.yday .ycode{min-width:60%;max-width:100%;padding:2px 1px;border-radius:3px;background:var(--accent,#50667a);font-size:8px;line-height:10px;color:#071826;text-align:center;font-weight:900;overflow:hidden;white-space:nowrap;text-overflow:clip}
  .yday.no-shift .ycode{background:#324458;color:#b0bfcb}.yday.now,.yday.now[style]{outline:2px solid #5bffeb;outline-offset:1px;box-shadow:0 0 13px #27e5cf70;background:#1f3b46}.yday.now .ynum{color:#69ffeb;font-weight:950}.yday:hover{border-color:#5fe9d8;background:#253e53}
  .today-btn{border-color:#368478;color:#75f4e7;background:#123b3d}.navrow-year{position:relative;flex-wrap:wrap}.navrow-year .year-nav{margin-inline-start:115px}.navrow-year .year-today{min-width:115px}.navrow .navtitle{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center;text-align:center}
  .plan-dialog{width:min(760px,100%)}.plan-meta{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
  .plansteps{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px;max-height:280px;overflow:auto;padding:3px}.planstep{background:#14283a;border:1px solid #35516a;border-radius:10px;padding:9px;min-width:0}.planstep .field{margin:0}.planstephead{display:flex;justify-content:space-between;align-items:center;margin-bottom:5px}.planidx{font-size:10px;color:#82abbc;font-weight:800}.planminibtn{border:1px solid #31546a;color:#9abfcd;background:#152e40;border-radius:6px;font-size:12px;padding:3px 6px}.planstep select{width:100%}.quickadd{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}.actions.start{justify-content:flex-start}.actions.between{justify-content:space-between}
  .chip{border:1px solid #395a69;background:#183345;border-radius:9px;color:#d5eaef;padding:9px 11px;font-size:12px;font-weight:700}.chip:hover{border-color:#5edbd0}
  .planstatus{font-size:10px;letter-spacing:.1em;color:#84dcd3;font-weight:800}
  @media(min-width:651px) and (max-width:1099px){.year{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media(max-width:650px){.navrow-year .year-nav{margin-inline-start:0}.navrow-year .year-today{min-width:0}.year-nav{gap:7px}.year-nav b{font-size:12px}.shell{padding:14px;border-radius:19px}.hero{grid-template-columns:minmax(0,1fr) 112px;padding:16px;min-height:150px}.orbit{width:103px;height:103px}.orbtxt .count-value{font-size:23px}.orbtxt .count-units{font-size:8px}.orbtxt .count-label{font-size:7px;max-width:81px}.big{font-size:29px}.head{margin-bottom:15px}.week{gap:6px;overflow-x:auto;grid-template-columns:repeat(7,minmax(78px,1fr));scroll-snap-type:x proximity;padding-bottom:7px;scrollbar-color:#3e596e transparent}.daycard{padding:9px 7px 8px;border-radius:10px;scroll-snap-align:start}.datenum{font-size:20px}.shiftcode{font-size:14px}.weekday{font-size:8px;letter-spacing:0}.shifttime{font-size:9px;line-height:1.3;white-space:normal;min-height:24px}.track{margin-top:6px}.year{grid-template-columns:repeat(2,minmax(0,1fr))}.ym{padding:10px}.mcell{min-height:66px;padding:5px}.mcode{font-size:9px}.typefields{grid-template-columns:1fr 54px 48px}}
  @media(max-width:390px){.hero{grid-template-columns:minmax(0,1fr) 83px}.orbit{width:82px;height:82px}.orbtxt .count-value{font-size:19px}.orbtxt .count-units{font-size:7px}.orbtxt .count-label{font-size:7px;max-width:62px}.orbtxt .count-label-full{display:none}.orbtxt .count-label-short{display:block}.orbit-clock{gap:3px;padding:5px}.brandtitle{font-size:15px}.brandmark{width:31px;height:31px}.pill{display:none}.topright{gap:5px;flex-wrap:wrap;justify-content:flex-end}.ico{width:36px;height:36px;min-width:36px;font-size:17px}.week{gap:5px}.daycard{padding:8px 7px}.datenum{font-size:18px}.shiftcode{font-size:13px}.year{grid-template-columns:repeat(1,minmax(0,1fr));gap:6px}.track-labels{font-size:7px}.track-labels span:nth-child(2),.track-labels span:nth-child(4){display:none}}
  .diag-dialog{width:min(940px,96vw);max-height:92vh;overflow:auto}
  .diag-section{border:1px solid #334e63;background:#142439;border-radius:12px;padding:13px;margin:12px 0}
  .diag-section h3{color:#9de4df;font-size:12px;text-transform:uppercase;letter-spacing:.12em;margin:0 0 10px}
  .diag-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:9px}
  .diag-item{padding:9px;border-radius:9px;background:#1c3045;overflow-wrap:anywhere}
  .diag-item small{display:block;color:#9cacc0;font-size:10px;margin-bottom:6px}
  .diag-item strong{display:block;color:#e3f5f7;font-size:17px}
  .diag-scroll{max-height:210px;overflow:auto;border:1px solid #34506a;border-radius:9px}
  .diag-table{border-collapse:collapse;width:100%;font-size:11px}
  .diag-table th,.diag-table td{padding:8px;text-align:left;border-bottom:1px solid #2c455b;vertical-align:top}
  .diag-table th{position:sticky;top:0;background:#1c3045;color:#9fe9e0}.diag-table td{color:#d9e8f4;background:#132439}
  .diag-muted{color:#92aac0;font-size:11px}
  .diag-warn{color:#ffc589}.diag-err{color:#ff9f9f}
  .ym{cursor:pointer;transition:border-color .16s,transform .16s,box-shadow .16s}
  .ym:hover{border-color:#5be7d9;box-shadow:0 0 18px #43daca18;transform:translateY(-2px)}
  .ymhead button{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;color:inherit;background:transparent;border:0;padding:4px 2px;text-align:left;font:inherit;cursor:pointer}
  .ymhead button:hover{color:#69fff0}
  .mcell{min-height:90px}.mcode{white-space:normal;overflow-wrap:anywhere;line-height:1.25;font-size:11px;font-weight:750}
  .ico.edit-ico{color:#65eae0;border-color:#40847e96;background:#12353d}.ico.edit-ico:hover{background:#1b5155}
  .picker-dialog{width:min(500px,100%)}.picker-quick{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:15px}
  @media(max-width:650px){.mcode{font-size:9px}.mcell{min-height:75px}}
  .extra-panel{margin:14px 0;border-radius:14px;padding:14px;border:1px solid #477c8188;background:linear-gradient(128deg,#142c38,#17243a)}
  .extra-panel[hidden],.inline-newtype[hidden],.extra-fields[hidden]{display:none!important}
  .extra-check{font-weight:750;font-size:12px;color:#daf2f5;cursor:pointer}
  .extra-fields{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(100px,1fr);gap:12px;margin-top:13px}
  .new-type-toggle{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px dashed #45a9aa;color:#82f1e5;background:#183943;padding:9px 11px;border-radius:9px;font-size:11px;font-weight:750;white-space:nowrap}
  .type-chooser{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end}
  .type-chooser .field{margin:0}
  .inline-newtype{border:1px solid #3d6c74;padding:15px;border-radius:13px;background:linear-gradient(120deg,#112b35,#19273a);margin:13px 0}
  .inline-newtype .formgrid{margin-top:8px}
  .extra-indicator{font-size:9px;display:inline-flex;align-items:center;gap:3px;margin:5px 0 0;color:#8bf6df;border:1px solid #3a83735e;background:#10392f70;border-radius:6px;padding:3px 6px;max-width:100%}
  .month-extra{font-size:9px;color:#9bf3db;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:5px}
  @media(max-width:520px){.extra-fields,.type-chooser{grid-template-columns:1fr}.new-type-toggle{justify-self:start}.inline-newtype .formgrid{grid-template-columns:1fr}}
  .holiday-tag{display:inline-flex;align-items:center;margin:5px 0 1px;padding:2px 5px;font-size:9px;line-height:1.35;border:1px solid #f3c87875;border-radius:5px;color:#f9d792;background:#654d2255;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .mcell .holiday-tag{display:block;max-width:100%;font-size:8px;margin-top:4px}.holiday-dot{position:absolute;right:1px;top:1px;width:5px;height:5px;background:#ffdb78;border-radius:100%;box-shadow:0 0 5px #ffd36d}
  .quickadd #cycle-length{width:100%}.plan-meta .field{min-width:0}
  .plan-dialog{width:min(1040px,100%)}
  .plansteps{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px;max-height:360px;overflow:auto;padding:4px;border-radius:12px;background:#0d1c2b;border:1px solid #2b4b62;scrollbar-color:#3b6075 #112337}
  .plan-day{font:inherit;min-width:0;min-height:86px;text-align:left;display:flex;flex-direction:column;gap:5px;align-items:flex-start;justify-content:flex-start;border:1px solid var(--day-accent,#3d546a);background:linear-gradient(155deg,#1c3045,#0f2030);color:#e1edf6;border-radius:10px;padding:9px 7px;cursor:pointer;position:relative;transition:background .12s,border-color .12s}
  .plan-day:hover{border-color:#6be0da;background:#23384e}
  .plan-day:focus-visible,.plan-paint:focus-visible{outline:2px solid #6be0da;outline-offset:2px}
  .plan-day.unassigned{border-style:dashed;--day-accent:#566475}
  .plan-day .plan-date{font-size:11px;color:#a9c0d0;font-weight:700}
  .plan-day .plan-dow{font-size:10px;color:#91a9b9}
  .plan-day .plan-label{max-width:100%;font-size:11px;font-weight:800;line-height:1.25;color:var(--day-accent,#bfcdda);white-space:normal;overflow-wrap:anywhere}
  .plan-day .plan-num{position:absolute;top:4px;right:6px;color:#54798d;font-size:9px}
  .plan-palette{display:flex;gap:7px;overflow-x:auto;padding:6px 2px 12px;scrollbar-color:#3b6075 #112337}
  .plan-paint{font:inherit;display:flex;align-items:center;gap:7px;flex:0 0 auto;max-width:200px;padding:9px 12px;border:1px solid #39586a;border-radius:10px;background:#172839;color:#cedfeb;font-size:12px;cursor:pointer}
  .plan-paint.active{background:#284153;border-color:#62dcd4;box-shadow:0 0 0 1px #3db2b599}
  .plan-swatch{width:9px;height:9px;flex:0 0 9px;border-radius:3px;box-shadow:0 0 9px currentColor}
  .plan-set{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin:12px 0}
  .plan-set>.field{width:170px;margin:0}
  .plan-instructions{font-size:12px;color:#b3c6d6;margin:6px 0 10px}
  .plan-count{font-size:11px;color:#83a9b8;font-weight:700}
  @media(max-width:750px){.plansteps{grid-template-columns:repeat(4,minmax(0,1fr));max-height:45vh}.plan-day{min-height:80px}}
  @media(max-width:490px){.plansteps{grid-template-columns:repeat(3,minmax(0,1fr))}.plan-day{padding:8px 5px}.plan-meta{grid-template-columns:1fr}.plan-set>.field{width:100%}}

  .repeat-panel{margin:14px 0;padding:13px;border:1px solid #3e6477;border-radius:12px;background:linear-gradient(120deg,#112b3c,#162335)}
  .repeat-panel .settingsline{font-size:13px;font-weight:780;color:#d5f4f3}
  .repeat-panel #repeat-fields{padding-top:13px}
  .repeat-panel #repeat-fields[hidden]{display:none}
  .repeat-panel .smallhelp{margin:2px 0 0;font-size:11px;line-height:1.55;color:#9ab7c9}
  .repeat-dialog{width:min(760px,100%)}
  .repeat-new{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap;padding:15px;background:#132c3d;border:1px solid #3e6577;border-radius:12px}
  .repeat-new .field{margin:0;flex:1 1 160px}.repeat-new .action{margin-bottom:0}
  .repeat-list{display:flex;flex-direction:column;gap:8px}
  .repeat-item{display:flex;align-items:center;gap:10px;background:#14293b;border:1px solid #355065;border-radius:10px;padding:10px}
  .repeat-dot{width:11px;height:33px;flex-shrink:0;border-radius:6px}
  .repeat-info{display:flex;flex-direction:column;gap:4px;flex:1;min-width:0;font-size:12px}
  .repeat-info small{font-size:11px;color:#8eafc4;line-height:1.5}
  .repeat-advanced{border-top:1px solid #385267;margin-top:18px;padding-top:12px;color:#95c8cf;font-size:12px}

  .planner-palette{display:flex;gap:6px;overflow-x:auto;padding:5px 1px 10px;scrollbar-color:#355c73 #142539}
  .planner-paint{white-space:nowrap;display:flex;align-items:center;gap:7px;padding:8px 11px;background:#14283a;border:1px solid #36566b;border-radius:9px;color:#cce1ec;font-size:11px;cursor:pointer}
  .planner-paint i{width:10px;height:10px;display:inline-block;border-radius:3px;flex-shrink:0}
  .planner-paint.active{background:#234656;border-color:#56e4da;color:#e7f9ff;box-shadow:inset 0 0 0 1px #56e4da66}
  .dialog.day-dialog{width:min(1060px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:clamp(14px,2vw,26px);overscroll-behavior:contain}
  .day-dialog .dlghead{position:sticky;top:-27px;z-index:2;background:#142336;padding:12px 0;border-bottom:1px solid #334e61}
  .day-shortcut-head{margin:14px 0 16px}
  .day-shortcuts{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}
  .day-shortcut{display:inline-flex;align-items:center;gap:7px;min-height:37px;border-radius:10px;padding:8px 11px;background:#142538;border:1px solid #35516a;color:#daebf5;cursor:pointer;font-size:12px;font-weight:700;max-width:100%}
  .day-shortcut i{display:inline-block;width:9px;height:9px;border-radius:50%;flex:none}
  .day-shortcut.selected{border-color:#54dcd0;background:#183b45;box-shadow:0 0 0 1px #44aaa9 inset}
  .allowance-carry{margin:13px 0 8px;font-size:13px}
  .field[hidden]{display:none!important}
  @media(max-width:700px){.dialog.day-dialog{width:calc(100vw - 8px);max-height:calc(100dvh - 8px);padding:12px}.day-dialog .dlghead{top:-14px}.day-shortcuts{flex-wrap:nowrap;overflow-x:auto;padding-bottom:7px}.day-shortcut{white-space:nowrap;flex:none}}
  .dialog.planner-dialog{width:min(1480px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:clamp(12px,1.6vw,24px)}
  .planner-dialog .dlghead{margin-bottom:10px}
  .planner-dialog .planner-nav{margin:8px 0 12px}
  .planner-dialog .planner-day{min-height:76px;gap:5px}
  .planner-dialog .planner-empty{min-height:62px}
  .planner-dialog .planner-calendar{gap:6px}
  @media(max-width:700px){.dialog.planner-dialog{width:calc(100vw - 8px);max-height:calc(100dvh - 8px);padding:12px;border-radius:13px}.planner-dialog .planner-day{min-height:64px}.planner-dialog .planner-empty{min-height:44px}.planner-dialog .planner-calendar{gap:3px}}
  .planner-nav{display:flex;align-items:end;gap:10px;margin:12px 0 18px}
  .planner-nav .field{width:118px;margin:0 15px 0 0}.planner-monthtitle{flex:1;min-width:0;text-align:center;font-size:19px;font-weight:850;text-transform:capitalize;color:#e9fafa;background:#15263a;border:1px solid #35556b;border-radius:9px;padding:7px 4px;cursor:pointer}
  .planner-nav .action{font-size:20px;padding:7px 15px}
  .planner-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px}
  .planner-dow{font-size:10px;letter-spacing:.12em;text-align:center;color:#97b5c9;padding-bottom:5px;font-weight:800}
  .planner-empty{min-height:72px}
  .planner-day{position:relative;min-width:0;min-height:89px;border-radius:12px;border:1px solid #355067;background:linear-gradient(160deg,#16283d,#101b2c);color:#e7f6ff;display:flex;flex-direction:column;text-align:left;padding:9px;gap:8px;transition:background .15s,border-color .15s}
  .planner-day strong{font-size:14px}.planner-day span{font-size:11px;line-height:1.3;overflow-wrap:anywhere;color:#88a7bd}
  .planner-day.planner-filled{border-top:3px solid var(--accent,#4c829a)}.planner-day.planner-filled span{color:var(--accent,#9fdad8);font-weight:800}
  .planner-day:hover{border-color:#68e5da;background:#213b4b}.planner-day small{position:absolute;right:7px;top:6px;color:#74dcd6}
  .planner-day.planner-external{border-style:dashed;border-color:#365d78}.planner-day.planner-external small{color:#5ed9d6}.planner-day.planner-today{outline:2px solid #58e7db;outline-offset:-2px}
  .planner-notice{margin-top:15px}
  @media(max-width:700px){.planner-dialog{padding:13px}.planner-calendar{gap:3px}.planner-day{min-height:70px;padding:6px 4px;border-radius:7px}.planner-day strong{font-size:12px}.planner-day span{font-size:9px}.planner-dow{font-size:9px}.planner-empty{min-height:50px}.planner-nav{gap:5px}.planner-nav .field{width:85px;margin:0}.planner-nav .action{padding:5px 9px;font-size:17px}.planner-monthtitle{font-size:15px}}
  .diag-dialog details.diag-section{padding:12px 14px;border:1px solid #304e63;border-radius:12px;margin:9px 0;background:#122439}.diag-dialog details.diag-section summary{cursor:pointer;font-size:13px;font-weight:750;color:#d4f4f6;list-style:revert}.diag-dialog details.diag-section[open] summary{margin-bottom:12px}
  .shift-global-calendar{margin:10px 0 14px;border:1px solid #34566c;border-radius:11px;background:#102437;padding:9px 14px}.shift-global-calendar>summary{cursor:pointer;color:#c7f4ef;font-weight:750;font-size:13px}.shift-global-calendar[open]>summary{margin-bottom:12px}.shift-global-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px 16px;align-items:start}.shift-global-fields .field{margin:7px 0}.shift-global-fields .settingsline{margin:8px 0}.shift-global-fields .smallhelp{max-width:560px}
  .shift-save-ok{padding:10px 14px;margin:10px 0;border-radius:10px;background:#145643;color:#d9fff3;font-size:13px;font-weight:750;border:1px solid #2b8d6e}
  @media(prefers-reduced-motion:reduce){.orbit:before{animation:none}.daycard{transition:none}}
  `;

  class ShiftDeckCard extends HTMLElement {
    _now(){return new Date();}
    _lang(){const lang=String(this._hass?.locale?.language||this._hass?.language||'de').replace('_','-').toLowerCase();return lang.startsWith('de')?'de':lang.startsWith('en')?'en':'en';}
    _locale(){return this._hass?.locale?.language||this._hass?.language||'de-DE';}
    _t(key){return UI[this._lang()]?.[key]||UI.de[key]||key;}
    _pretty(d,opts){return d.toLocaleDateString(this._locale(),opts);}
    _weekday(d,style='short'){return new Intl.DateTimeFormat(this._locale(),{weekday:style}).format(d).replace(/\.$/,'').toLocaleUpperCase(this._locale());}
    static getConfigElement(){return document.createElement('shiftdeck-card-editor');}
    static getStubConfig(){return {profile:'default',view:'week',demo:true,time_display:'clean'};}
    constructor(){
      super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML=`<style>${css}</style><div id="root"></div>`;
      this._root=this.shadowRoot.querySelector('#root');this._config={profile:'default',view:'week',demo:true,time_display:'clean'};this._profile=fresh();this._profileReady=false;this._backend=false;
      this._mode='week';this._cursor=new Date();this._modal=null;this._dayDraft=null;this._planDraft=null;this._planYear=new Date().getFullYear();this._planPaintType='';this._plannerYear=new Date().getFullYear();this._plannerMonth=new Date().getMonth();this._returnToPlanner=false;this._plannerPaintType='';this._plannerGoogleVisible=false;this._plannerRepeatOn=false;this._plannerRepeatDays=28;this._error='';this._events=[];this._holidays={};this._holidayCache=new Map();this._cache=new Map();this._query=0;this._busy=false;this._sourceStamp='';this._hass=null;
      this.shadowRoot.addEventListener('click',e=>this._click(e));
      this.shadowRoot.addEventListener('change',e=>{
        if(e.target.id==='stats-show-voided'){
          this._statsShowVoided=!!e.target.checked;this._render();return;
        }
        if(e.target.id==='stats-year'){
          const year=Number(e.target.value);
          if(Number.isInteger(year)&&year>=2020&&year<=2100&&year!==this._statsYear){this._statsYear=year;this._statsData=null;this._statsEvents=[];this._error='';this._loadStatistics();}
          return;
        }
        if(e.target.id==='planner-year'){
          const year=Number(e.target.value);
          if(Number.isInteger(year)&&year>=2020&&year<=2100){this._plannerYear=year;this._plannerMonth=0;this._error='';this._render();this._fetchPlannerMonth();}
          return;
        }
        if(e.target.matches('[data-shift-field="repeat_mode"]')){
          const wrapper=this.shadowRoot.querySelector('.shift-repeat-amount');if(wrapper)wrapper.hidden=e.target.value!=='on';
          return;
        }
        if(e.target.matches('[data-shift-field="annual_account"]')){
          const wrap=this.shadowRoot.querySelector('.shift-annual-amount');
          if(wrap)wrap.hidden=!e.target.value;
          const input=wrap?.querySelector('[data-shift-field="annual_amount"]');
          if(e.target.value&&input&&!input.value)input.value='1';
          if(!e.target.value&&input)input.value='';
          return;
        }
        if(e.target.matches('[data-shift-field="posting_mode"]')){
          const wrapper=this.shadowRoot.querySelector('.shift-posting-fields');if(wrapper)wrapper.hidden=e.target.value==='none';
          return;
        }
        if(e.target.id==='external-calendar-enabled'){
          const selector=this.shadowRoot.getElementById('external-calendar-config');
          if(selector)selector.hidden=!e.target.checked;
          return;
        }
        if(e.target.id==='planner-show-google'){
          this._plannerGoogleVisible=!!e.target.checked;this._render();return;
        }
        if(e.target.id==='planner-paint-repeat'){
          this._plannerRepeatOn=!!e.target.checked;this._render();return;
        }
        if(e.target.id==='planner-repeat-days'){
          const n=Number(e.target.value);if(Number.isInteger(n))this._plannerRepeatDays=n;
          return;
        }
        if(e.target.id==='planner-month'){
          const month=Number(e.target.value);
          if(Number.isInteger(month)&&month>=0&&month<=11){this._plannerMonth=month;this._error='';this._render();this._fetchPlannerMonth();}
          return;
        }
        if(e.target.matches('[data-annual-carry-forward], [data-annual-carry-override]')){
          const row=e.target.closest('[data-annual-acc]');
          const auto=row?.querySelector('[data-annual-carry-forward]')?.checked;
          const manual=row?.querySelector('[data-annual-carry-override]')?.checked;
          const field=row?.querySelector('[data-annual-field="carry"]');
          if(field)field.disabled=!!(auto&&!manual);
          return;
        }
        if(e.target.id==='repeat-enabled'){
          const fields=this.shadowRoot.getElementById('repeat-fields');if(fields)fields.hidden=!e.target.checked;
          return;
        }
        if(e.target.id==='extra-enabled'){
          const fields=this.shadowRoot.getElementById('extra-fields');if(fields)fields.hidden=!e.target.checked;
          return;
        }
        if(e.target.id!=='day-type')return;
        this.shadowRoot.querySelectorAll('.day-shortcut').forEach(el=>el.classList.toggle('selected',el.dataset.type===e.target.value));
        const selected=this._profile.types.find(t=>t.id===e.target.value);if(!selected)return;
        const start=this.shadowRoot.getElementById('day-start'),end=this.shadowRoot.getElementById('day-end'),next=this.shadowRoot.getElementById('day-next');
        if(start)start.value=selected.start||'';if(end)end.value=selected.end||'';
        if(next)next.checked=!!(selected.start&&selected.end&&timeMins(selected.end)<timeMins(selected.start));
        const mode=this.shadowRoot.getElementById('day-time-mode');if(mode)mode.value='profile';
        const hint=this.shadowRoot.getElementById('day-time-hint');if(hint)hint.textContent=this._t('timeInherited');
      });
      this.shadowRoot.addEventListener('input',e=>{
        if(e.target.matches('[data-shift-field="start"], [data-shift-field="end"]')){
          const form=e.target.closest('.shift-fields');
          const start=form?.querySelector('[data-shift-field="start"]')?.value||'';
          const end=form?.querySelector('[data-shift-field="end"]')?.value||'';
          const hint=form?.querySelector('[data-shift-overnight]');
          if(hint)hint.textContent=start&&end&&timeMins(end)<timeMins(start)
            ?(this._lang()==='de'?'↪ Schichtende am Folgetag (+1 Tag).':'↪ Shift ends on the following day (+1 day).')
            :(this._lang()==='de'?'Leer lassen, wenn dieser Typ keine festen Uhrzeiten hat.':'Leave blank if this shift has no fixed hours.');
        }
        if(e.target.id==='day-start'||e.target.id==='day-end'){
          const mode=this.shadowRoot.getElementById('day-time-mode');if(mode)mode.value='custom';
          const hint=this.shadowRoot.getElementById('day-time-hint');if(hint)hint.textContent=this._t('timeManual');
        }
      });
      this._timer=null;this._countdownTarget=null;this._countdownDisplay='';this._statsYear=new Date().getFullYear();this._statsTab='overview';this._statsData=null;this._statsEvents=[];this._statsCache=new Map();this._statsLoading=false;this._statsShowVoided=false;this._diagData=null;this._diagError='';
    }
    setConfig(config){
      if(!config || typeof config!=='object')throw Error(UI.de.configError);
      const oldProfile=this._config.profile,oldCalendar=this._config.calendar;
      this._config={profile:'default',view:'week',demo:true,time_display:'clean',...config};
      if(oldProfile!==this._config.profile){this._profileReady=false;this._profile=fresh();this._loadProfile();}
      this._mode=['week','month','year'].includes(this._config.view)?this._config.view:'week';
      if(oldCalendar!==this._config.calendar)this._fetch(true);
      this._render();
    }
    set hass(hass){
      const first=!this._hass;this._hass=hass;
      if(first){this._loadProfile();this._fetch();}
      else {const ent=this._calendar(),state=ent&&hass.states[ent];const stamp=state?.last_updated||'';if(stamp!==this._sourceStamp){this._sourceStamp=stamp;if(stamp)this._fetch(true);}}
    }
    connectedCallback(){if(!this._timer)this._timer=setInterval(()=>{if(!this._modal)this._render();},60000);this._render();}
    disconnectedCallback(){if(this._timer)clearInterval(this._timer);this._timer=null;this._query++;}
    getCardSize(){return this._mode==='year'?10:this._mode==='month'?8:6;}
    _calendar(){return this._profile.settings?.calendar_enabled?(this._profile.settings?.calendar_entity||this._config.calendar||''):'';}
    _demo(){return !this._calendar() && !this._cycleActive() && !(this._profile.repeat_rules||[]).length && !Object.keys(this._profile.overrides||{}).length && !Number.isInteger(this._profile.settings?.yearly_manual_start) && this._config.demo!==false;}
    _cycleActive(){const entries=[this._profile.cycle,...Object.values(this._profile.plans||{})];return entries.some(c=>c && c.mode!=='calendar' && validDate(c.anchor) && Array.isArray(c.steps) && c.steps.length);}
    _cycleFor(key){
      const year=key.slice(0,4);
      if(this._profile.plans?.[year])return this._profile.plans[year];
      const legacy=this._profile.cycle;
      return legacy?.anchor?.startsWith(year+'-')?legacy:null;
    }
    _manualYear(key){
      const year=Number(key.slice(0,4));
      const start=this._profile.settings?.yearly_manual_start;
      return Number.isInteger(start)&&year>=start;
    }
    async _loadProfile(){
      if(!this._hass||this._profileReady)return;
      try {const data=await this._hass.callWS({type:'shiftdeck/get_profile',profile:this._config.profile||'default'});this._profile={...fresh(),...data,cycle:data?.cycle||fresh().cycle,plans:data?.plans||{},repeat_rules:data?.repeat_rules||[],finance:data?.finance||fresh().finance};this._backend=true;this._error='';}
      catch(err){this._backend=false;this._profile=fresh();this._error=this._t('noStorage');}
      this._profileReady=true;this._render();this._fetch(true);
    }
    async _persist(profile, options={}){
      if(!this._hass||!this._backend){this._error=this._t('unableStore');this._render();return false;}
      try{const res=await this._hass.callWS({type:'shiftdeck/save_profile',profile:this._config.profile||'default',expected_revision:this._profile.revision||0,payload:profile});
        this._profile={...profile,revision:res.revision};this._error='';this._saveNotice=this._lang()==='de'?'✓ Erfolgreich gespeichert':'✓ Saved successfully';this._modal=Object.hasOwn(options,'modalAfterSuccess')?options.modalAfterSuccess:this._modal;this._dayDraft=options.dayDraftAfterSuccess||null;this._render();return true;
      }catch(err){this._error=`${this._t('failedSave')}: ${String(err?.message||err)}. ${this._t('conflict')}`;this._render();return false;}
    }
    // Only rebase configuration changes that this dialog actually edited. The
    // live booking engine may update finance.entries / confirmations concurrently;
    // copying the stale whole draft would undo those transactions.
    _mergeSettingsAgainstLatest(base, edited, latest){
      const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
      // Older ShiftDeck rules may lack paid_direct, and the Python storage
      // validator rewrites numeric strings (e.g. '-1' -> '-1.0000') on save.
      // These are not user changes and must not block removing an obsolete
      // AZK hour rule from an annual-allowance shift type.
      const ruleShape=r=>r==null?r:{
        id:r.id,type_id:r.type_id,account_id:r.account_id,
        amount:Number(String(r.amount??'0').replace(',','.')),
        paid_direct:r.paid_direct===true,label:String(r.label??'')
      };
      const equalRule=(a,b)=>equal(ruleShape(a),ruleShape(b));
      const asMap=items=>new Map((items||[]).map(x=>[x.id,x]));
      const conflicts=[];
      const mergeList=(oldItems,newItems,currentItems,label,isEqual=equal)=>{
        const before=asMap(oldItems),after=asMap(newItems),current=asMap(currentItems);
        for(const [id,old] of before){
          if(after.has(id))continue;
          if(current.has(id)&&!isEqual(current.get(id),old)){conflicts.push(label+' '+id);continue;}
          current.delete(id);
        }
        for(const [id,item] of after){
          const old=before.get(id);
          if(isEqual(item,old))continue;
          const server=current.get(id);
          if(old===undefined){
            if(server!==undefined&&!isEqual(server,item)){conflicts.push(label+' '+id);continue;}
          }else if(server===undefined||(!isEqual(server,old)&&!isEqual(server,item))){conflicts.push(label+' '+id);continue;}
          current.set(id,item);
        }
        return [...current.values()];
      };
      const merged=clone(latest);
      merged.types=mergeList(base.types,edited.types,latest.types,'Schichttyp');
      merged.finance={...latest.finance};
      merged.finance.rules=mergeList(base.finance?.rules,edited.finance?.rules,latest.finance?.rules,'Buchungsregel',equalRule);
      merged.settings={...latest.settings};
      for(const [key,value] of Object.entries(edited.settings||{})){
        if(equal(value,base.settings?.[key]))continue;
        const server=latest.settings?.[key];
        if(!equal(server,base.settings?.[key])&&!equal(server,value)){conflicts.push('Einstellung '+key);continue;}
        merged.settings[key]=value;
      }
      if(conflicts.length)throw new Error((this._lang()==='de'?'Gleiche Einstellungen wurden parallel geändert: ':'Settings were changed in parallel: ')+conflicts.join(', '));
      return merged;
    }
    async _saveSettingsSafely(edited,after){
      const base=this._settingsBase||clone(this._profile);
      for(let attempt=0;attempt<3;attempt++){
        let latest;
        try{latest=await this._hass.callWS({type:'shiftdeck/get_profile',profile:this._config.profile||'default'});}
        catch(err){this._error=this._t('failedSave')+': '+String(err?.message||err);this._render();return false;}
        let merged;
        try{merged=this._mergeSettingsAgainstLatest(base,edited,latest);}
        catch(err){this._error=String(err?.message||err);this._render();return false;}
        // Prevent generic _persist's rerender on a transient revision conflict.
        try{
          const res=await this._hass.callWS({type:'shiftdeck/save_profile',profile:this._config.profile||'default',expected_revision:latest.revision||0,payload:merged});
          this._profile={...merged,revision:res.revision};
          const created=this._profile.types.find(t=>t.id===this._settingsNewTypeId);
          if(after?.kind==='day'&&created&&this._dayDraft){
            Object.assign(this._dayDraft,{type_id:created.id,start:created.start||'',end:created.end||'',time_mode:'profile',next_day:!!(created.start&&created.end&&timeMins(created.end)<timeMins(created.start)),newTypeCreated:true});
          }
          this._error='';this._saveNotice=this._lang()==='de'?'✓ Erfolgreich gespeichert':'✓ Saved successfully';this._modal=after;
          this._settingsDraft=null;this._settingsBase=null;this._settingsNewTypeId=null;this._settingsReturnDay=null;this._settingsReturnPlanner=false;
          this._render();return true;
        }catch(err){
          const message=String(err?.message||err);
          if(attempt<2&&/conflict|zwischenzeit|revision/i.test(message))continue;
          this._error=this._t('failedSave')+': '+message;
          this._render();return false;
        }
      }
      return false;
    }
    _period(){
      if(this._mode==='year'){const y=this._cursor.getFullYear();return [new Date(y,0,1),new Date(y+1,0,1)];}
      if(this._mode==='month'){
        // The visual monthly grid always contains 42 cells, including dates in
        // adjacent months. Fetch every visible date instead of the named month
        // alone, otherwise those padding cells incorrectly say 'Keine Schicht'.
        const s=monthStart(this._cursor),monday=addDays(s,-(s.getDay()+6)%7);
        return [monday,addDays(monday,42)];
      }
      const s=addDays(new Date(),0);return [s,addDays(s,8)];
    }
    async _fetchHolidays(force=false){
      const cal=this._profile.settings?.holiday_calendar||'';
      if(!cal||!this._hass){this._holidays={};return;}
      const wanted=this._cursor.getFullYear(),years=[...new Set([wanted,new Date().getFullYear(),new Date().getFullYear()+1])];
      const index={};
      for(const y of years){
        const key=cal+'|'+y,saved=this._holidayCache.get(key);let events;
        if(!force&&saved&&Date.now()-saved.when<3600000){events=saved.events;}
        else{
          try{
            const start=new Date(y,0,1),end=new Date(y+1,0,1);
            const url=`calendars/${encodeURIComponent(cal)}?start=${encodeURIComponent(iso(start))}&end=${encodeURIComponent(iso(end))}`;
            const raw=await this._hass.callApi('GET',url);events=Array.isArray(raw)?raw:(raw?.events||[]);
            this._holidayCache.set(key,{when:Date.now(),events});
          }catch(error){events=[];}
        }
        for(const ev of events){
          if(!ev.start)continue;
          const first=eventLocalDate(ev.start),end=eventLocalDate(ev.end||ev.start);
          const len=dateOnly(ev.start)?Math.max(1,Math.min(366,Math.round((dayUTC(dkey(end))-dayUTC(dkey(first)))/86400000))):1;
          for(let i=0;i<len;i++){const day=dkey(addDays(first,i));(index[day]??=[]).push(String(ev.summary||this._t('holidayTitle')));}
        }
      }
      this._holidays=index;
    }
    _holiday(key){return (this._holidays||{})[key]||[];}
    _holidayMark(key,compact=false){const h=this._holiday(key);if(!h.length)return '';const title=h.join(' · ');return compact?`<span class="holiday-dot" title="${E(title)}" aria-label="${E(title)}"></span>`:`<span class="holiday-tag" title="${E(title)}">✳ ${E(title)}</span>`;}
    async _fetch(force=false){
      if(!this._hass)return;
      const cal=this._calendar();
      if(!cal){this._events=[];await this._fetchHolidays(force);this._render();return;}
      const token=++this._query, [start,end]=this._period();
      this._busy=true;this._render();
      try{
        const requests=[];
        if(this._mode==='year')for(let month=0;month<12;month++)requests.push([new Date(start.getFullYear(),month,1),new Date(start.getFullYear(),month+1,1)]);
        else if(this._mode==='month')requests.push([addDays(start,-7),end]);
        // Independent of the selected month/year, load upcoming duties for the live countdown.
        const upcomingStart=addDays(this._now(),-1),upcomingEnd=addDays(this._now(),42);
        if(this._mode==='week')requests.push([upcomingStart,upcomingEnd]);
        else if(!(start<=upcomingStart && end>=upcomingEnd))requests.push([upcomingStart,upcomingEnd]);
        let result=[];
        for(let i=0;i<requests.length;i+=3){
          const batch=await Promise.all(requests.slice(i,i+3).map(async ([s,e])=>{
            const key=`${cal}|${dkey(s)}|${dkey(e)}`,saved=this._cache.get(key);
            const ttl=this._mode==='year'?600000:90000;
            if(!force&&saved&&Date.now()-saved.when<ttl)return saved.events;
            const path=`calendars/${encodeURIComponent(cal)}?start=${encodeURIComponent(iso(s))}&end=${encodeURIComponent(iso(e))}`;
            const raw=await this._hass.callApi('GET',path);
            const list=Array.isArray(raw)?raw:(raw?.events||[]);
            this._cache.set(key,{events:list,when:Date.now()});return list;
          }));
          if(token!==this._query)return;
          result.push(...batch.flat());
        }
        if(token===this._query){
          const seen=new Set();this._events=result.filter(ev=>{const key=JSON.stringify(ev);if(seen.has(key))return false;seen.add(key);return true;});
          this._error='';
        }
      }catch(err){if(token===this._query)this._error=`${this._t('calendarFailed')}: ${String(err?.message||err)}`;}
      finally{if(token===this._query){await this._fetchHolidays(force);this._busy=false;this._render();}}
    }
    async _fetchDay(dateKey){
      const cal=this._calendar();if(!cal||!this._hass)return;
      const start=fromKey(dateKey),end=addDays(start,2);
      try{
        const path=`calendars/${encodeURIComponent(cal)}?start=${encodeURIComponent(iso(addDays(start,-1)))}&end=${encodeURIComponent(iso(end))}`;
        const raw=await this._hass.callApi('GET',path),list=Array.isArray(raw)?raw:(raw?.events||[]);
        const found=new Set(this._events.map(ev=>JSON.stringify(ev)));
        for(const ev of list){const k=JSON.stringify(ev);if(!found.has(k)){this._events.push(ev);found.add(k);}}
      }catch(err){this._error=`${this._t('calendarFailed')}: ${String(err?.message||err)}`;}
    }
    _index(events=this._events){
      const byDay={};
      for(const event of events){
        if(!event?.start)continue;
        const s=eventLocalDate(event.start),e=eventLocalDate(event.end||event.start);
        if(Number.isNaN(s.getTime()))continue;
        const isAllDay=dateOnly(event.start);
        const count=isAllDay?Math.max(1,Math.min(400,Math.round((e-s)/86400000))):1;
        for(let i=0;i<count;i++){
          const date=dkey(addDays(s,i));(byDay[date]??=[]).push({...event,_continuation:i>0});
        }
      }
      return byDay;
    }
    _match(event){
      const text=normalize(event?.summary||'');if(!text)return null;
      const patterns=[];
      for(const t of this._profile.types||[])for(const s of String(t.match||t.name||'').split(',').map(x=>normalize(x)).filter(Boolean))patterns.push({t,s});
      patterns.sort((a,b)=>b.s.length-a.s.length);
      for(const {t,s} of patterns){if(text===s|| (s.length>=3 && text.includes(s)))return t;}
      return null;
    }
    _cycleType(key){
      if(!this._cycleActive())return null;
      const c=this._cycleFor(key);if(!c||c.mode==='calendar'||!c.steps?.length||!validDate(c.anchor))return null;const offset=dayUTC(key)-dayUTC(c.anchor),idx=((offset % c.steps.length)+c.steps.length)%c.steps.length;
      return this._profile.types.find(t=>t.id===c.steps[idx])||null;
    }
    _seriesFor(key){
      const found=(this._profile.repeat_rules||[]).filter(r=>r.anchor<=key && r.anchor.slice(0,4)===key.slice(0,4) && (!r.until||key<=r.until) && r.every_days>0 && (dayUTC(key)-dayUTC(r.anchor))%r.every_days===0);
      return found[found.length-1]||null;
    }
    _entry(date,index,allowCalendar=false){
      const key=dkey(date),override=this._profile.overrides?.[key],types=this._profile.types||[];
      if(override){
        if(override.skip)return {type:null,short:'·',name:this._t('none'),color:'#51657b',start:'',end:'',events:[],excluded:true};
        const type=types.find(t=>t.id===override.type_id);
        // Older versions saved blank day times even when a shift type supplied standard times.
        // New profile-linked overrides follow future changes to the type's default times.
        const inherited=override.time_mode==='profile'||(!override.time_mode&&((!override.start&&!override.end)||(!!type&&override.start===type.start&&override.end===type.end)));
        const start=inherited?(type?.start||''):(override.start||'');
        const end=inherited?(type?.end||''):(override.end||'');
        const nextDay=inherited?!!(start&&end&&timeMins(end)<timeMins(start)):!!override.next_day;
        return {type:type||null,short:visibleShort(type),name:type?.name||this._t('unknown'),color:type?.color||'#708296',start,end,nextDay,note:override.note,extra:override.extra||null,override:true,timeMode:inherited?'profile':'custom',events:index[key]||[]};
      }
      // Date-based rules: each shift may repeat at its own interval; newest rule wins.
      // A manually corrected day always overrides a recurring rule.
      const rule=this._seriesFor(key);
      if(rule){
        const type=types.find(t=>t.id===rule.type_id);
        if(type){
          const inherited=rule.time_mode!=='custom';
          const start=inherited?(type.start||''):(rule.start||'');
          const end=inherited?(type.end||''):(rule.end||'');
          return {type,short:visibleShort(type),name:type.name,color:type.color,start,end,
            nextDay:!!(start&&end&&timeMins(end)<timeMins(start)),events:index[key]||[],
            recurring:true,ruleId:rule.id,timeMode:inherited?'profile':'custom'};
        }
      }
      const events=(this._manualYear(key)&&!allowCalendar)?[]:(index[key]||[]),cycleType=this._cycleType(key),cycleMode=this._cycleFor(key)?.mode||'calendar';
      const matchingEvent=events.find(e=>this._match(e));
      if(cycleType && (cycleMode==='cycle'||!matchingEvent))return {type:cycleType,short:visibleShort(cycleType),name:cycleType.name,color:cycleType.color,start:cycleType.start||'',end:cycleType.end||'',nextDay:!!(cycleType.start&&cycleType.end&&timeMins(cycleType.end)<timeMins(cycleType.start)),events,cycle:true};
      let ev=matchingEvent||events[0];
      if(!ev&&this._demo()&&!this._manualYear(key)&&date.getFullYear()===new Date().getFullYear()){
        const dayNumber=Math.floor((date-new Date(2026,0,1))/86400000);
        const sequence=['f','f','m','m','n','n','r','r'];const id=sequence[((dayNumber%8)+8)%8];
        const t=types.find(x=>x.id===id)||types[0];if(t){const demoTimes={f:['05:30','13:30'],m:['13:30','21:30'],n:['21:30','05:30']};const pair=demoTimes[id]||['',''];return {type:t,short:visibleShort(t),name:t.name,color:t.color,start:t.start||pair[0],end:t.end||pair[1],nextDay:!!(pair[0]&&pair[1]&&pair[1]<pair[0]),demo:true,events:[]};}
      }
      if(!ev)return {type:null,short:'·',name:this._t('none'),color:'#51657b',start:'',end:'',events:[]};
      const type=this._match(ev);const prefer=this._profile.settings?.prefer_calendar;
      const fromStart=eventClock(ev.start),fromEnd=eventClock(ev.end);
      const timed=!!(fromStart&&fromEnd);
      const start=prefer&&timed?fromStart:(type?.start||fromStart);
      const end=prefer&&timed?fromEnd:(type?.end||fromEnd);
      const nextDay=timed&&prefer ? eventLocalDate(ev.end).getDate()!==eventLocalDate(ev.start).getDate() || (eventLocalDate(ev.end)-eventLocalDate(ev.start)>86400000) : !!(start&&end&&timeMins(end)<timeMins(start));
      return {type,short:visibleShort(type),name:type?.name||ev.summary||this._t('unknown'),color:type?.color||'#8b9fb3',start,end,nextDay,events,note:ev.summary||''};
    }
    _track(entry){
      // New, clean default: no confusing double segment when a night shift crosses midnight.
      // Legacy 24h timeline remains opt-in for people who want it.
      const mode=this._config.time_display||'clean';
      if(mode==='off')return '';
      const start=timeMins(entry.start),end=timeMins(entry.end);
      if(start===null||end===null)return '';
      const nextDay=!!entry.nextDay||end<start;
      const span=Math.max(0,end-start+(nextDay?1440:0));
      if(mode!=='timeline'){
        const hrs=Math.floor(span/60),mins=span%60;
        const duration=`${hrs} h ${pad(mins)} min`;
        return `<span class="time-capsule" title="${E(entry.start)}–${E(entry.end)}"><span class="capsule-icon" aria-hidden="true">◷</span>${E(duration)}${nextDay?`<span class="overnight-icon" title="${E(this._t('nextDayMarker'))}">↗</span>`:''}</span>`;
      }
      const ticks='<div class="track-labels" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>';
      const first=Math.min(span,1440-start),pct=n=>((n/1440)*100).toFixed(3);
      const label=`${entry.start}–${entry.end}${nextDay?' (+1)':''}`;
      return `<div class="track" title="${E(label)} · ${E(this._t('timeAxis'))}" aria-label="${E(label)}"><div class="bar" style="left:${pct(start)}%;width:${pct(first)}%"></div>${span>first?`<div class="bar track-next" style="left:0%;width:${pct(span-first)}%"></div>`:''}</div>${ticks}${nextDay?`<span class="track-overnight">${E(this._t('nextDayMarker'))}</span>`:''}`;
    }
    _countdownString(target,now){
      if(!Number.isFinite(target))return '—:—';
      const minutes=Math.max(0,Math.ceil((target-now.getTime())/60000));
      return `${pad(Math.floor(minutes/60))}:${pad(minutes%60)}`;
    }
    _hero(index){
      const now=this._now();let chosen=null,chosenDate=null,isActive=false,percentage=0,minsLeft=0,nextBegin=null;
      // Find current/upcoming timed duty for the hero independently of the countdown to the next start.
      for(let i=-1;i<40;i++){
        const date=addDays(now,i),entry=this._entry(date,index);
        if(!entry.start||!entry.end)continue;
        const st=timeMins(entry.start),en=timeMins(entry.end);
        if(st===null||en===null)continue;
        const begin=new Date(date);begin.setHours(Math.floor(st/60),st%60,0,0);
        const finish=new Date(date);finish.setHours(Math.floor(en/60),en%60,0,0);
        if(entry.nextDay||en<=st)finish.setDate(finish.getDate()+1);
        if(begin>now && (nextBegin===null||begin<nextBegin))nextBegin=begin;
        if(!chosen && finish>now){chosen=entry;chosenDate=date;isActive=begin<=now;percentage=isActive?Math.round(Math.min(100,Math.max(0,(now-begin)/(finish-begin)*100))):0;minsLeft=isActive?Math.max(0,Math.ceil((finish-now)/60000)):0;}
      }
      this._nextKey=chosenDate?dkey(chosenDate):dkey(now);
      this._countdownTarget=nextBegin?.getTime()??null;
      const known=this._countdownTarget!==null;
      const time=this._countdownString(this._countdownTarget,now);
      const dialProgress=isActive?percentage:0;
      const orbit=`<div class="orbit"><div class="dial" style="--progress:${dialProgress}%"></div><div class="orbtxt orbit-clock"><strong class="count-value" data-countdown>${E(time)}</strong><span class="count-units">${E(this._t('countdownUnits'))}</span><span class="count-label count-label-full">${E(known?this._t('countdownNext'):this._t('countdownUnknown'))}</span><span class="count-label count-label-short">${E(known?this._t('countdownCompact'):this._t('countdownUnknown'))}</span></div></div>`;
      if(!chosen)return `<section class="hero" style="--accent:#5ae6e0"><div><div class="eyebrow">${E(this._t('yearCalendar'))} · SHIFTDECK</div><div class="big">${E(this._t('rhythm'))}</div><div class="timing">${E(this._calendar()?this._t('noShift'):this._t('chooseCalendar'))}</div><div class="hint">${E(this._t('defaultHint'))}</div></div>${orbit}</section>`;
      const label=isActive?this._t('current'):this._t('upcoming');
      const timeline=isActive?`${Math.floor(minsLeft/60)}h ${pad(minsLeft%60)}m ${this._t('remaining')}`:this._pretty(chosenDate,{weekday:'long',day:'2-digit',month:'long'});
      return `<section class="hero" style="--accent:${E(chosen.color)}"><div><div class="eyebrow">${E(label)} <span style="color:#6de5dd"> / </span> ${this._demo()?E(this._t('demo')):'SHIFTDECK'}</div><div class="big">${E(chosen.name)}</div><div class="timing">${E(chosen.start)} <span style="color:#6f879b">—</span> ${E(chosen.end)} ${chosen.nextDay?`<span class="label">${E(this._t('nextDay'))}</span>`:''}</div><div class="hint">${E(timeline)}</div></div>${orbit}</section>`;
    }
    _week(index){const today=new Date();
      return `<div class="week">${Array.from({length:7},(_,i)=>{const date=addDays(today,i),k=dkey(date),en=this._entry(date,index);return `<button class="daycard ${i===0?'today':''}" data-action="day" data-day="${k}" style="--accent:${E(en.color)}" title="${E(en.name)} · ${k}"><span class="weekday">${E(this._weekday(date))}</span><div class="datenum">${pad(date.getDate())}</div><span class="shiftcode">${E(en.short)}</span><span class="shiftname" title="${E(en.name)}">${E(en.name)}</span><span class="shifttime">${en.start?`${E(en.start)}<br> ${E(en.end)}`:'&nbsp;'}</span>${this._track(en)}${this._holidayMark(k)}${en.extra?`<span class="extra-indicator" title="${E(en.extra.label)}">✦ ${E(extraDisplay(en.extra,this._locale()))}</span>`:''}${en.override?`<span class="indicator" title="${E(this._t('manuallyChanged'))}">✦</span>`:''}</button>`;}).join('')}</div>`;
    }
    _month(index){const date=monthStart(this._cursor),firstOffset=(date.getDay()+6)%7,first=addDays(date,-firstOffset),now=dkey(new Date());
      return `<div class="navrow"><button class="navbtn" data-action="prev" aria-label="‹">‹</button><div class="navtitle"><b>${E(this._pretty(date,{month:'long',year:'numeric'}))}</b><button class="navbtn today-btn" data-action="today">${E(this._t('today'))}</button></div><button class="navbtn" data-action="next" aria-label="›">›</button></div><div class="monthgrid">${Array.from({length:7},(_,i)=>`<span class="micro" style="text-align:center">${E(this._weekday(new Date(2024,0,1+i)))}</span>`).join('')}${Array.from({length:42},(_,i)=>{const d=addDays(first,i),k=dkey(d),en=this._entry(d,index),off=d.getMonth()!==date.getMonth();return `<button data-action="day" data-day="${k}" class="mcell ${off?'off':''} ${k===now?'now':''}" style="--accent:${E(en.color)}" title="${E(en.name)}"><span class="mnum">${d.getDate()}</span>${k===now?`<span class="today-flag" style="margin-left:5px">${E(this._t('today'))}</span>`:''}<span class="mcode">${E(en.name)}</span>${this._holidayMark(k)}${en.extra?`<div class="month-extra" title="${E(en.extra.label)}">✦ ${E(extraDisplay(en.extra,this._locale()))}</div>`:''}${en.type||en.events.length?'<div class="mline"></div>':''}</button>`;}).join('')}</div>`;
    }
    _year(index){
      const y=this._cursor.getFullYear(),now=dkey(new Date());
      return `<div class="navrow navrow-year"><div class="year-nav"><button class="navbtn" data-action="prev" aria-label="${E(this._t('stepBack'))}">‹</button><b>${E(this._t('yearCalendar'))} · ${y}</b><button class="navbtn" data-action="next" aria-label="${E(this._t('stepForward'))}">›</button></div><button class="navbtn today-btn year-today" data-action="today" title="${E(this._t('currentYear'))}">◉ ${E(this._t('currentYear'))}</button></div><div class="year">${Array.from({length:12},(_,m)=>{
        const d=new Date(y,m,1),offset=(d.getDay()+6)%7,days=new Date(y,m+1,0).getDate();
        return `<section class="ym" data-action="open-month" data-month="${m}" data-year="${y}" title="${E(this._t('monthView'))}: ${E(this._pretty(d,{month:'long',year:'numeric'}))}"><div class="ymhead"><button type="button" data-action="open-month" data-month="${m}" data-year="${y}" aria-label="${E(this._t('monthView'))}: ${E(this._pretty(d,{month:'long',year:'numeric'}))}"><span>${E(this._pretty(d,{month:'long'}).toLocaleUpperCase(this._locale()))}</span><span class="micro">${m+1} / 12 ↗</span></button></div><div class="ygrid">${Array.from({length:7},(_,i)=>`<span class="yweek">${E(this._weekday(new Date(2024,0,1+i)))}</span>`).join('')}${Array.from({length:offset},()=>'<span class="yday blank" aria-hidden="true"></span>').join('')}${Array.from({length:days},(_,i)=>{
          const day=new Date(y,m,i+1),k=dkey(day),en=this._entry(day,index),code=en.short==='·'?'–':en.short;
          return `<button class="yday ${k===now?'now':''} ${en.short==='·'?'no-shift':''}" style="--accent:${E(en.color)}" data-action="day" data-day="${k}" aria-label="${E(this._pretty(day,{day:'numeric',month:'long'}))}: ${E(en.name)}${k===now?' · '+this._t('today'):''}" title="${E(this._pretty(day,{day:'numeric',month:'long'}))}: ${E(en.name)}"><span class="ynum">${i+1}</span><span class="ycode">${E(code)}</span>${k===now?'<i class="today-dot" aria-hidden="true"></i>':''}${this._holidayMark(k,true)}</button>`;
        }).join('')}</div></section>`;
      }).join('')}</div>`;
    }
    _footer(){return `<div class="footer"><div class="legend">${(this._profile.types||[]).map(t=>`<span class="leg" title="${E(t.name)}" style="--accent:${E(t.color)}"><i class="dot"></i>${E(t.name)}</span>`).join('')}</div></div>`;}
    _render(){
      if(!this._root)return;
      // The planner is redrawn after EVERY quick assignment and backend save.
      // Keep its scroll offset rather than forcing users to scroll back down.
      const oldPlanner=this._root.querySelector('.planner-dialog');
      if(oldPlanner)this._plannerScrollTop=oldPlanner.scrollTop;
      const index=this._index();
      const body=this._mode==='month'?this._month(index):this._mode==='year'?this._year(index):this._week(index);
      this._root.innerHTML=`<article class="shell"><header class="head"><div class="brand"><div class="brandmark"><svg viewBox="0 0 32 32" fill="none" stroke="#65e9e0" stroke-width="2"><circle cx="16" cy="16" r="11"/><path d="M16 3v7m0 12v7M3 16h7m12 0h7M16 16l8-6"/></svg></div><div><div class="brandtitle">SHIFT<em>DECK</em></div><div class="micro">SCHICHT-COCKPIT</div></div></div><div class="topright">${this._demo()?`<span class="pill">◇ ${E(this._t('demo'))}</span>`:''}<button class="ico" title="${E(this._st('title'))}" aria-label="${E(this._st('title'))}" data-action="stats-open">▥</button><button class="ico edit-ico" title="${E(this._t('datePicker'))}" aria-label="${E(this._t('datePicker'))}" data-action="edit-select">✎</button><button class="ico" title="${E(this._t('buildPlan'))}" data-action="plan">▦</button><button class="ico" title="${E(this._t('editProfiles'))}" data-action="settings">⚙</button><button class="ico" title="${this._lang()==='de'?'Diagnose-Logbuch':'Diagnostic log'}" aria-label="${this._lang()==='de'?'Diagnose-Logbuch':'Diagnostic log'}" data-action="diagnostics-open">☷</button></div></header>${this._error?`<div class="alert">${E(this._error)}</div>`:''}${this._hero(index)}<div class="toolbar"><div class="secttitle">${E(this._t(this._mode==='week'?'daysAhead':this._mode==='month'?'monthView':'yearView'))}</div><div class="seg">${[['week','week'],['month','month'],['year','year']].map(([mode,key])=>`<button class="tab ${this._mode===mode?'selected':''}" data-action="mode" data-mode="${mode}">${E(this._t(key))}</button>`).join('')}</div></div><div class="planstatus" style="margin-top:12px">${this._manualYear(dkey(this._cursor))?`◈ ${E(this._t('plannerYear'))} ${this._cursor.getFullYear()}`:''}${(this._profile.repeat_rules||[]).length?` ◈ ${E(this._profile.repeat_rules.length)} ${E(this._t('repeatExisting'))}`:''}</div>${body}${this._footer()}</article>${this._modal?this._renderModal(index):''}`;
      if(this._saveNotice){const head=this._root.querySelector('.dialog .dlghead');if(head){const confirmation=document.createElement('div');confirmation.className='shift-save-ok';confirmation.textContent=this._saveNotice;head.after(confirmation);}}
      const newPlanner=this._root.querySelector('.planner-dialog');
      if(newPlanner&&Number.isFinite(this._plannerScrollTop))newPlanner.scrollTop=this._plannerScrollTop;
    }
    _renderModal(index){
      if(this._modal.kind==='stats')return this._statsModal();
      if(this._modal.kind==='diagnostics')return this._diagnosticsModal();
      if(this._modal.kind==='settings')return this._settingsModal();
      if(this._modal.kind==='repeats')return this._repeatModal();
      if(this._modal.kind==='picker')return this._pickerModal();
      const key=this._modal.day,date=fromKey(key),entry=this._entry(date,index),over=this._profile.overrides?.[key],types=this._profile.types||[];
      const draft=this._dayDraft;
      const typeId=draft?.type_id||entry.type?.id||types[0]?.id||'';
      // An empty date may have no calendar entry; the select nevertheless
      // preselects the first shift type. Populate its standard times immediately
      // rather than waiting for the user to change the selection once.
      const selectedType=types.find(t=>t.id===typeId);
      const start=draft?.start??(entry.start||selectedType?.start||'');
      const end=draft?.end??(entry.end||selectedType?.end||'');
      const timeMode=draft?.time_mode||entry.timeMode||(selectedType?.start&&selectedType?.end?'profile':'custom');
      const note=draft?.note??over?.note??'';
      const nextDay=draft?.next_day??(entry.start&&entry.end?!!entry.nextDay:!!(start&&end&&timeMins(end)<timeMins(start)));
      const extra=draft?draft.extra:(over?.extra||null),extraOn=!!extra;
      const label=extra?.label||'', hours=draft?.extraRaw && parseDecimalHours(draft.extraRaw)===null ? draft.extraRaw : (extra && Number.isFinite(extra.hours)?extra.hours.toLocaleString(this._locale(),{maximumFractionDigits:4}):'');
      const startRule=(this._profile.repeat_rules||[]).find(r=>r.anchor===key);
      const activeRule=this._seriesFor(key);
      const repeatOn=draft?.repeat_enabled??!!startRule;
      const repeatDays=draft?.repeat_days??startRule?.every_days??28;

      return `<div class="veil" data-action="backdrop"><div class="dialog day-dialog" role="dialog" aria-modal="true"><div class="dlghead"><div><div class="micro">${E(this._t('dayEditor'))}</div><div class="dlgtitle">${E(this._pretty(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</div></div><button class="ico" data-action="close" aria-label="${E(this._t('close'))}">✕</button></div>
      ${this._error?`<div class="alert">${E(this._error)}</div>`:''}
      ${draft?.newTypeCreated?`<div class="help" style="margin-bottom:12px;border-color:#419d8b">${E(this._t('typeCreated'))}</div>`:''}
      <div class="help underlined">${E(over?this._t('dayChanged'):this._t('dayHelp'))} ${this._holidayMark(key)} ${entry.events.length?`${E(this._t('calendarEvents'))}: ${E(entry.events.map(x=>x.summary).join(' · '))}`:E(this._t('noCalendarDay'))}</div>
      <div class="day-shortcut-head"><div class="micro">${this._lang()==='de'?'SCHICHT SCHNELL WECHSELN':'QUICK SHIFT SELECT'}</div><div class="day-shortcuts">${types.map(t=>`<button type="button" class="day-shortcut ${t.id===typeId?'selected':''}" data-action="day-pick-type" data-type="${E(t.id)}" title="${E(t.name)}"><i style="background:${E(t.color)}"></i>${E(t.name)}</button>`).join('')}</div></div>
      <div class="type-chooser"><div class="field"><label>${E(this._t('shiftType'))}</label><select id="day-type">${types.map(t=>`<option value="${E(t.id)}" ${typeId===t.id?'selected':''}>${E(t.name)}</option>`).join('')}</select></div><button type="button" class="new-type-toggle" data-action="open-types-from-day" aria-expanded="false" title="${E(this._t('newTypeHere'))}">＋ ${E(this._t('newTypeHere'))}</button></div>
      <div class="formgrid"><div class="field"><label>${E(this._t('starts'))}</label><input type="time" id="day-start" value="${E(start)}"></div><div class="field"><label>${E(this._t('ends'))}</label><input type="time" id="day-end" value="${E(end)}"></div></div>
      <div class="profile-time-line"><input type="hidden" id="day-time-mode" value="${E(timeMode)}"><span id="day-time-hint" class="profile-time-note">${E(this._t(timeMode==='profile'?'timeInherited':'timeManual'))}</span><button type="button" class="reset-profile-time" data-action="reset-profile-time">↻ ${E(this._t('useProfileTimes'))}</button></div>
      <div class="field"><label>${E(this._t('note'))}</label><input id="day-note" maxlength="400" value="${E(note)}" placeholder="${E(this._t('notePlaceholder'))}"></div><label class="settingsline"><input type="checkbox" id="day-next" ${nextDay?'checked':''}> ${E(this._t('nextCalendarDay'))}</label>
      ${activeRule?`<div class="repeat-panel"><label class="settingsline"><input type="checkbox" id="day-repeat-change"> ${this._lang()==='de'?'Änderung im Zyklus wiederholen':'Repeat this change in cycle'}</label><p class="smallhelp">${this._lang()==='de'?'Ohne Haken gilt die Änderung nur heute. Mit Haken gilt sie ab diesem Datum alle '+activeRule.every_days+' Tage.':'Off: only this day. On: repeat at this position from this day onward.'}</p><p class="smallhelp">↻ ${this._lang()==='de'?'Dieser Tag gehört zu einer Wiederholungsserie. „Tag speichern“ ändert nur diesen Termin.':'This day belongs to a series. Saving the day changes only this date.'}</p><details><summary>${this._lang()==='de'?'Wiederholungsserie bearbeiten':'Edit repeating series'}</summary><div class="field" style="max-width:220px;margin:12px 0"><label>${this._lang()==='de'?'Alle X Tage':'Repeat every X days'}</label><input type="number" id="series-days" min="1" max="3660" value="${E(activeRule.every_days)}"></div><div class="actions" style="justify-content:flex-start;flex-wrap:wrap"><button class="action" data-action="save-series-future">${this._lang()==='de'?'Diesen und alle folgenden':'This and following'}</button><button class="action" data-action="save-series-all">${this._lang()==='de'?'Gesamte Serie':'Entire series'}</button><button class="action danger" data-action="delete-series">${this._lang()==='de'?'Serie löschen':'Delete series'}</button></div><p class="smallhelp">${this._lang()==='de'?'Die ausgewählte Schicht und Zeit gelten bei Änderung der Serie für die Wiederholungen. Einzelne andere Tagesausnahmen bleiben erhalten.':'The selected shift and time apply to series occurrences; other one-day exceptions remain.'}</p></details></div>`:selectedType?.repeat_days?`<p class="smallhelp">↻ ${this._lang()==='de'?'Standard im Monatsplaner: alle':'Default in planner: every'} ${E(selectedType.repeat_days)} ${this._lang()==='de'?'Tage':'days'}</p>`:''}
      <details class="extra-panel"><summary>${this._lang()==='de'?'Sonderbuchung für diesen Tag (optional)':'Special posting for this day (optional)'}</summary><label class="settingsline extra-check"><input id="extra-enabled" type="checkbox" ${extraOn?'checked':''}> ${E(this._t('extraToggle'))}</label>
      <div class="extra-fields" id="extra-fields" ${extraOn?'':'hidden'}><div class="field"><label>${E(this._t('extraLabel'))}</label><input id="extra-label" maxlength="80" value="${E(label)}" placeholder="${E(this._t('extraExample'))}"></div>
      <div class="field"><label>${E(this._t('extraHours'))}</label><input id="extra-hours" type="text" inputmode="decimal" maxlength="12" value="${E(hours)}" placeholder="0,25"></div>
      <div class="field"><label>${E(this._st('accountForExtra'))}</label><select id="extra-account"><option value="">${E(this._st('noAccountForExtra'))}</option>${(this._profile.finance?.accounts||[]).filter(a=>a.unit==='h').map(a=>`<option value="${E(a.id)}" ${extra?.account_id===a.id?'selected':''}>${E(a.name)}</option>`).join('')}</select></div></div><p class="smallhelp" style="margin:9px 0 0">${E(this._t('extraHoursHint'))}</p></details>
      <p class="smallhelp">${E(this._t('localOnly'))}</p>
      ${(this._profile.finance?.accounts||[]).length?`<div class="account-booking"><div class="micro">${E(this._st('bookingTitle'))}</div><p class="smallhelp">${E(this._st('bookingHelp'))}</p><span class="badge">${E(this._st(this._profile.finance?.confirmations?.[key]?'bookingDone':'bookingOpen'))}</span><div class="actions"><button class="action primary" data-action="stats-book-day">${E(this._st(this._profile.finance?.confirmations?.[key]?'bookingUpdate':'bookingDo'))}</button>${this._profile.finance?.confirmations?.[key]?`<button class="action danger" data-action="stats-cancel-day">${E(this._st('bookingCancel'))}</button>`:''}</div></div>`:''}
      <div class="actions">${(over||entry.recurring||entry.cycle)?`<button class="action danger" data-action="remove-day">${E(this._t('plannerRemoveDay'))}</button>`:''}${startRule?`<button class="action danger" data-action="remove-repeat-from-day">${E(this._t('plannerRemoveRepeat'))}</button>`:''}<button class="action" data-action="close">${E(this._t('cancel'))}</button><button class="action primary" data-action="save-day">${E(this._t('saveDay'))}</button></div></div></div>`;
    }
    _readDayDraft(){
      const get=id=>this.shadowRoot.getElementById(id);
      const extraOn=!!get('extra-enabled')?.checked;
      const extra=extraOn?{label:(get('extra-label')?.value||'').trim(),hours:parseDecimalHours(get('extra-hours')?.value),account_id:get('extra-account')?.value||''}:null;
      return {type_id:get('day-type')?.value||'',start:get('day-start')?.value||'',end:get('day-end')?.value||'',time_mode:get('day-time-mode')?.value==='custom'?'custom':'profile',note:get('day-note')?.value||'',next_day:!!get('day-next')?.checked,extra,extraRaw:extraOn?(get('extra-hours')?.value||''):'',repeat_enabled:false,repeat_days:0};
    }
    _showDayError(message){
      this._error=message;
      const dialog=this.shadowRoot.querySelector('.dialog');
      if(!dialog){this._render();return;}
      let alert=dialog.querySelector('.alert');
      if(!alert){alert=document.createElement('div');alert.className='alert';dialog.querySelector('.dlghead')?.after(alert);}
      alert.textContent=message;
    }
    _validateDayDraft(draft,requireAccount=false){
      if(!draft.type_id){this._showDayError(this._t('chooseType'));return false;}
      if(!!draft.start!==!!draft.end){this._showDayError(this._t('bothTimes'));return false;}
      if(draft.extra){
        if(!draft.extra.label){this._showDayError(this._t('extraMissingName'));return false;}
        if(draft.extra.hours===null){this._showDayError(this._t('extraBadValue'));return false;}
        if(requireAccount&&!draft.extra.account_id){this._showDayError(this._st('extraNeedsAccount'));return false;}
      }
      return true;
    }
    _dayOverride(draft){
      const entry={type_id:draft.type_id,start:draft.start,end:draft.end,time_mode:draft.time_mode,note:draft.note,
        next_day:!!draft.next_day||!!(draft.start&&draft.end&&timeMins(draft.end)<timeMins(draft.start))};
      if(draft.extra)entry.extra=clone(draft.extra);
      return entry;
    }
    _afterDaySave(){return this._returnToPlanner?{kind:'repeats'}:null;}
    _sameDayOverride(left,right){
      const shape=value=>value==null?null:[value.type_id||'',value.start||'',value.end||'',value.time_mode||'',value.note||'',!!value.next_day,!!value.skip,
        value.extra?[value.extra.label||'',Number(value.extra.hours),value.extra.account_id||'']:null];
      return JSON.stringify(shape(left))===JSON.stringify(shape(right));
    }
    async _saveDayDraft(draft,closeOnSuccess=true,book=false){
      this._dayDraft=draft;
      const day=this._modal.day;
      const posted=!!this._profile.finance?.confirmations?.[day]||!!this._profile.finance?.auto_posted?.[day];
      if(!this._validateDayDraft(draft,book||posted))return false;
      if(!this._hass||!this._backend){this._showDayError(this._t('unableStore'));return false;}
      if(this._savingDay)return false;
      this._savingDay=true;
      try{
        const res=await this._hass.callWS({type:'shiftdeck/save_day',profile:this._config.profile||'default',day,
          base_override:clone(this._profile.overrides?.[day]||{}),override:this._dayOverride(draft),book,manual_year:!!this._returnToPlanner});
        this._profile={...fresh(),...res.profile};this._statsData=null;this._error='';
        this._saveNotice=this._lang()==='de'?'✓ Erfolgreich gespeichert':'✓ Saved successfully';
        this._modal=closeOnSuccess?this._afterDaySave():{kind:'day',day};this._dayDraft=closeOnSuccess?null:draft;
        this._render();
        window.dispatchEvent(new CustomEvent('shiftdeck-profile-changed',{detail:{profile:this._config.profile||'default'}}));
        return true;
      }catch(err){
        this._showDayError(this._t('failedSave')+': '+String(err?.message||err));return false;
      }finally{this._savingDay=false;}
    }
    async _fetchPlannerMonth(){
      const cal=this._calendar();this._plannerEvents=[];
      if(!cal||!this._hass){this._render();return;}
      const y=this._plannerYear,m=this._plannerMonth;
      const start=new Date(y,m,1),end=new Date(y,m+1,1);
      try{
        const path=`calendars/${encodeURIComponent(cal)}?start=${encodeURIComponent(iso(addDays(start,-1)))}&end=${encodeURIComponent(iso(addDays(end,1)))}`;
        const raw=await this._hass.callApi('GET',path);
        if(y===this._plannerYear&&m===this._plannerMonth){this._plannerEvents=Array.isArray(raw)?raw:(raw?.events||[]);this._render();}
      }catch(err){this._error=`${this._t('calendarFailed')}: ${String(err?.message||err)}`;this._render();}
    }
    _pickerModal(){const k=this._nextKey||dkey(new Date());return `<div class="veil" data-action="backdrop"><div class="dialog picker-dialog" role="dialog" aria-modal="true"><div class="dlghead"><div><div class="micro">${E(this._t('dayEditor'))}</div><div class="dlgtitle">${E(this._t('datePicker'))}</div></div><button class="ico" data-action="close" aria-label="${E(this._t('close'))}">✕</button></div><p class="help underlined">${E(this._t('pickerInfo'))}</p><div class="picker-quick"><button class="action" data-action="edit-next">${E(this._t('editCurrent'))}</button></div><div class="field"><label>${E(this._t('selectDate'))}</label><input type="date" id="edit-date" value="${E(k)}"></div><div class="actions"><button class="action" data-action="close">${E(this._t('cancel'))}</button><button class="action primary" data-action="edit-date">${E(this._t('openDate'))}</button></div></div></div>`;}
    _repeatModal(){
      const year=this._plannerYear,month=this._plannerMonth;
      const first=new Date(year,month,1),offset=(first.getDay()+6)%7;
      const days=new Date(year,month+1,0).getDate(),today=dkey(new Date());
      const rules=(this._profile.repeat_rules||[]).filter(r=>r.anchor.startsWith(year+'-'));
      const index=this._plannerGoogleVisible?this._index(this._plannerEvents||[]):{}; // Display-only Google layer.
      const cells=Array.from({length:offset},()=>'<span class="planner-empty" aria-hidden="true"></span>').join('')+
        Array.from({length:days},(_,i)=>{
          const date=new Date(year,month,i+1),key=dkey(date),entry=this._entry(date,index,true);
          const manually=!!this._profile.overrides?.[key]||!!entry?.recurring||!!entry?.cycle;
          const googleEvent=this._plannerGoogleVisible&&!manually?(index[key]||[])[0]:null;
          const external=!!googleEvent;
          const ruleAtDate=this._seriesFor(key);
          const exception=!!ruleAtDate&&!!this._profile.overrides?.[key]&&
            (entry?.type?.id!==ruleAtDate.type_id||entry.timeMode==='custom');
          const name=entry?.type?.name||(googleEvent?.summary||'');
          return `<button class="planner-day ${key===today?'planner-today':''} ${manually?'planner-filled':''} ${external?'planner-external':''}" style="--accent:${E(entry.color)}" data-action="planner-edit-day" data-day="${key}" aria-label="${E(this._pretty(date,{day:'numeric',month:'long',year:'numeric'}))} ${E(name||this._t('plannerEmpty'))}"><strong>${i+1}</strong><span>${E(name||'＋')}</span>${exception?`<small title="${this._lang()==='de'?'Einmalige Tagesausnahme, Rhythmus bleibt erhalten':'One-day exception; repeat stays intact'}">✎</small>`:ruleAtDate?`<small title="${this._lang()==='de'?'Wiederholung alle':'Repeat every'} ${E(ruleAtDate.every_days)} ${this._lang()==='de'?'Tage':'days'}">↻</small>`:external?'<small title="Google Kalender – Referenz">G</small>':''}</button>`;
        }).join('');
      return `<div class="veil" data-action="backdrop"><div class="dialog planner-dialog" role="dialog" aria-modal="true">
        <div class="dlghead"><div><div class="micro">${E(this._t('repeatManager'))}</div><div class="dlgtitle">${E(this._t('repeatTitle'))}</div></div><button class="ico" data-action="close" aria-label="${E(this._t('close'))}">✕</button></div>
        ${this._error?`<div class="alert" role="alert">${E(this._error)}</div>`:''}
        <p class="help">${E(this._t('repeatIntro'))}</p>
        <div class="planner-nav"><div class="field"><label>${E(this._t('plannerYear'))}</label><input id="planner-year" type="number" min="2020" max="2100" value="${year}"></div>
          <button type="button" class="action" data-action="planner-prev" aria-label="${E(this._t('plannerMonthPrev'))}">‹</button>
          <select id="planner-month" class="planner-monthtitle" aria-label="${E(this._t('plannerMonth'))}">${Array.from({length:12},(_,i)=>`<option value="${i}" ${i===month?'selected':''}>${E(this._pretty(new Date(year,i,1),{month:'long'}))}</option>`).join('')}</select>
          <button type="button" class="action" data-action="planner-next" aria-label="${E(this._t('plannerMonthNext'))}">›</button>
        </div>
        <div class="micro" style="margin:0 0 8px">${E(this._t('plannerPaint'))}</div>
        <div class="planner-palette" role="group" aria-label="${E(this._t('plannerPaint'))}">
          <button type="button" class="planner-paint ${!this._plannerPaintType?'active':''}" data-action="planner-select-type" data-type="">${E(this._t('plannerEditMode'))}</button>
          ${this._profile.types.map(t=>`<button type="button" class="planner-paint ${this._plannerPaintType===t.id?'active':''}" data-action="planner-select-type" data-type="${E(t.id)}"><i style="background:${E(t.color)}"></i>${E(t.name)}</button>`).join('')}
        </div>
        <div class="plan-options"><button class="action" data-action="planner-open-types">＋ ${this._lang()==='de'?'Schichttyp anlegen / bearbeiten':'Add / edit shift type'}</button><label class="settingsline"><input id="planner-show-google" type="checkbox" ${this._plannerGoogleVisible?'checked':''} ${this._calendar()?'':'disabled'}> ${this._lang()==='de'?'Externen Kalender als Vorlage anzeigen':'Show external calendar as reference'}</label>${this._calendar()?'':`<span class="smallhelp">${this._lang()==='de'?'Externer Kalender ist deaktiviert. Quelle unter ⚙ → Globale Kalendereinstellungen auswählen.':'External calendar disabled. Configure it in global calendar settings.'}</span>`}
        <p class="smallhelp">${this._lang()==='de'?'Wiederholung und Zeitkonto werden im Schichttypen-Editor festgelegt. Die ausgewählte Schicht übernimmt diese Vorgaben.':'Repeat interval and posting are configured in the shift-type editor.'}</p>
        <p class="smallhelp" style="margin:0 0 11px">${E(this._t('plannerPaintHint'))}</p></div>
        <div class="planner-calendar" role="group" aria-label="${E(this._t('plannerMonth'))}">
          ${Array.from({length:7},(_,i)=>`<span class="planner-dow">${E(this._weekday(new Date(2024,0,1+i)))}</span>`).join('')}
          ${cells}
        </div>
        <p class="smallhelp planner-notice">${E(this._t('plannerYearInfo'))} ${E(this._t('repeatNoAuto'))}</p>
        <div class="actions"><button class="action danger" data-action="planner-delete-year">${E(this._t('plannerRemoveYear'))}</button><button class="action" data-action="close">${E(this._t('close'))}</button></div>
      </div></div>`;
    }
    _st(key){
      const de={annual:'Jahresansprüche',entitlement:'Jahresanspruch',carry:'Rest Vorjahr',correction:'Korrektur (+/−)',annualSave:'Kontingente speichern',annualAdd:'Jahresanspruch hinzufügen',annualHint:'Urlaub, Sonderurlaub und andere freie Tage werden hier als Jahresansprüche geführt – getrennt vom Arbeitszeitkonto. Anspruch und Rest Vorjahr jedes Jahr selbst festlegen; geplante und tatsächlich verbrauchte Tage bleiben getrennt.',autoTitle:'Automatische Buchung abgeschlossener Schichten',autoStart:'Buchungen erst ab',autoHint:'Wichtig: Startdatum nicht vor einen bereits als Saldo übernommenen Zeitraum setzen. Bereits im Anfangssaldo enthaltene Tage nicht erneut buchen.',autoSummary:'Nach Abschluss der Schicht wird die Kontobuchung automatisch einmalig erfasst.',paidHelp:'Bei voller Obergrenze wird die restliche Gutschrift automatisch als bezahlte Mehrarbeit gezählt. Ein zusätzliches Konto ist nicht notwendig.',paidShiftLength:'Stunden je Mehrarbeitsschicht',paidLabel:'Bezahlte Mehrarbeit',paidShiftCount:'ganze Schichten',title:'STATISTIK & ZEITVERWALTUNG',overview:'Übersicht',accounts:'Arbeitszeitkonto',rules:'Buchungsregeln',journal:'Buchungen',year:'Jahr',close:'Schließen',loading:'Statistik wird geladen …',empty:'Noch keine Konten eingerichtet.',create:'Stundenkonto hinzufügen',save:'Änderungen speichern',name:'Bezeichnung',unit:'Einheit',hours:'Stunden',days:'Tage',shifts:'Schichten',opening:'Jahresübertrag / Anfangswert',cap:'Obergrenze (leer = unbegrenzt)',overflow:'Überlauf an Konto',noOverflow:'Kein Überlaufkonto',mode:'Bei Erreichen der Grenze',partial:'Nur Überschuss umleiten',whole:'Ganze Buchung umleiten',factor:'Umrechnungsfaktor (Quelleneinheiten je Zieleinheit)',divisor:'Anzeige-Teiler (z. B. 8 Stunden / Schicht)',remove:'Entfernen',count:'Schichtverteilung',unknown:'Noch nicht geplant',confirmed:'Bestätigte Tage',date:'Datum',amount:'Betrag',account:'Konto',reason:'Buchungsgrund',newBooking:'Manuelle Buchung',post:'Buchung hinzufügen',type:'Schichttyp',ruleHint:'Wenn automatische Buchungen aktiviert sind, werden Regeln nach Schichtende ohne Tagesbestätigung gebucht. Sonst ist eine manuelle Bestätigung möglich. Änderungen an Regeln verändern alte bestätigte Buchungen nicht rückwirkend.',ledgerHint:'Buchungen werden nicht stillschweigend gelöscht: Stornierungen bleiben als Historie erhalten.',past:'Gebuchter Saldo',unplanned:'Ein leeres Jahr gilt nicht automatisch als arbeitsfrei.',warnings:'Hinweise zum Überlauf',limit:'Kontolimit',noRules:'Noch keine Regeln. Normale Schichten buchen ohne Regel keine Zusatzstunden.',noEntries:'Noch keine bestätigten oder manuellen Buchungen.',statsHint:'Kontostand aus gespeicherten Buchungen und Überträgen. Prognose zählt nur noch nicht abgeschlossene Schichten. Stornierte Buchungen bleiben im Verlauf sichtbar. Google-Kalender wird nicht verändert.',calLoading:'Kalenderjahr wird geladen …',confirmedDay:'Bestätigt',unconfirmed:'Nicht gebucht',invalid:'Bitte gültige Dezimalwerte verwenden (höchstens vier Nachkommastellen).',conflict:'Änderungen konnten nicht gespeichert werden. Bitte Profil neu laden.',full:'Vollständig',dayUnit:'Tage',shiftUnit:'Schichten',hourUnit:'Stunden',extraNeedsAccount:'Zusätzliche Zeitbuchung hat noch kein zugeordnetes Stundenkonto.',bookingTitle:'ZEITKONTO · BESTÄTIGTE BUCHUNG',bookingHelp:'Beim Bestätigen werden die aktuellen Tagesdaten zuerst gespeichert und anschließend gebucht. Künftige Pläne bleiben bis zur Bestätigung nur Planung. „Tag speichern“ aktualisiert Zusatzzeiten bereits gebuchter Tage sofort. Geänderte Schichtregeln werden erst mit „Buchung aktualisieren“ neu angewendet.',bookingDone:'✓ Bestätigt',bookingOpen:'Noch nicht gebucht',bookingDo:'Schicht bestätigen & buchen',bookingUpdate:'Buchung aktualisieren',bookingCancel:'Buchung stornieren',accountForExtra:'Zeitkonto für Zusatzzeit',noAccountForExtra:'Ohne Kontozuordnung',confirmPosting:'Aktuelle Tagesdaten speichern und die Schicht mit zugeordneten Zusatzzeiten für diesen Tag verbindlich buchen?',noCalendar:'Schichtstatistik ohne erfundene Einträge.',confirmDelete:'Diese Position wirklich entfernen?',pending:'Noch bis Jahresende (netto)',yearSeparate:'Hier wird dein Arbeitszeitkonto mit Plus-/Minusstunden und der Mehrarbeitsgrenze eingerichtet. Urlaub und andere freie Tage verwaltest du separat unter Jahresansprüche.',missingAccount:'Lege zunächst mindestens ein Konto an.',manualOnly:'Beträge auf dem Arbeitszeitkonto entstehen nur durch Buchungen, nicht allein durch einen geplanten Dienst.'};
      const en={annual:'Annual entitlements',entitlement:'Annual entitlement',carry:'Carried over',correction:'Adjustment (+/−)',annualSave:'Save allowances',annualAdd:'Add annual entitlement',annualHint:'Manage holiday and other leave entitlements here, separately from your work time account. Enter each year’s entitlement and carried-over leave explicitly.',autoTitle:'Automatically book completed shifts',autoStart:'Post only from',autoHint:'Do not choose a date before an already imported balance to avoid duplicate credit.',autoSummary:'Once the shift ends, the entry is posted automatically once.',title:'STATISTICS & TIME MANAGEMENT',overview:'Overview',accounts:'Work time account',rules:'Booking rules',journal:'Journal',year:'Year',close:'Close',loading:'Loading statistics …',empty:'No accounts configured yet.',create:'Add time account',save:'Save changes',name:'Name',unit:'Unit',hours:'Hours',days:'Days',shifts:'Shifts',opening:'Year opening balance / carry-over',cap:'Upper limit (blank = unlimited)',overflow:'Overflow destination',noOverflow:'No overflow account',mode:'At upper limit',partial:'Route excess amount only',whole:'Route entire posting',factor:'Conversion factor (source units per target unit)',divisor:'Display divisor (e.g. 8 hours per shift)',remove:'Remove',count:'Shift distribution',unknown:'Not scheduled',confirmed:'Confirmed days',date:'Date',amount:'Amount',account:'Account',reason:'Booking description',newBooking:'Manual posting',post:'Add posting',type:'Shift type',ruleHint:'When automatic posting is enabled, rules post after a shift ends; otherwise confirm a day manually. Changing rules will not retroactively change confirmed postings.',ledgerHint:'Transactions are not silently removed; voided postings stay in history.',past:'Booked balance',unplanned:'A blank year does not mean a free day.',warnings:'Overflow notices',limit:'Account limit',noRules:'No rules configured. Ordinary shifts post nothing without a rule.',noEntries:'No confirmed or manual postings yet.',statsHint:'Balance comes from saved postings and carry-ins. Forecast includes only future shifts. Voided postings remain visible in the journal. Google Calendar is not modified.',calLoading:'Loading calendar year …',confirmedDay:'Confirmed',unconfirmed:'Not posted',invalid:'Enter valid decimal values (up to four decimal places).',conflict:'Could not save changes. Reload profile.',full:'Full',dayUnit:'Days',shiftUnit:'Shifts',hourUnit:'Hours',extraNeedsAccount:'Extra hours are missing an assigned hours account.',bookingTitle:'TIME ACCOUNT · CONFIRMED POSTING',bookingHelp:'Confirming first saves the current day, then posts its entries. Future plans remain forecasts until confirmed. Saving a posted day updates its extra time immediately. Refresh the posting to apply changed shift rules.',bookingDone:'✓ Confirmed',bookingOpen:'Not posted',bookingDo:'Confirm shift & post',bookingUpdate:'Update posting',bookingCancel:'Void posting',accountForExtra:'Account for extra hours',noAccountForExtra:'No account assigned',confirmPosting:'Save the current day and post the shift and assigned extra hours to the account?',noCalendar:'Shift counts do not invent data.',confirmDelete:'Remove this item?',pending:'Remaining until year-end (net)',yearSeparate:'Normal time balances continue across years. Annual allowances follow their configured carry-over rules.',missingAccount:'Create an account first.',manualOnly:'Planned duties do not automatically alter booked account balances.'};
      return (String(this._hass?.locale?.language||this._hass?.language||'de').toLowerCase().startsWith('de')?de:en)[key]||key;
    }
    _statsMoney(value){const n=Number(value||0);return Number.isFinite(n)?n.toLocaleString(this._locale(),{minimumFractionDigits:0,maximumFractionDigits:4}):'–';}
    _statsValidNumber(value,empty=false){return (empty&&value==='')||/^[+-]?\d+(?:[,.]\d{1,4})?$/.test(String(value||'').trim());}
    _statsNormalize(value){return String(value).trim().replace(',','.');}
    async _loadStatistics(){
      if(!this._hass||!this._backend)return;
      const year=this._statsYear;this._statsLoading=true;this._render();
      try{
        const stats=await this._hass.callWS({type:'shiftdeck/get_statistics',profile:this._config.profile||'default',year});
        if(year!==this._statsYear)return;
        this._statsData=stats;
        const cal=this._calendar();
        if(cal){
          if(this._statsCache.has(`${cal}|${year}`))this._statsEvents=this._statsCache.get(`${cal}|${year}`);
          else{
            const batch=[];
            for(let m=0;m<12;m++)batch.push([new Date(year,m,1),new Date(year,m+1,1)]);
            const events=[];
            for(let i=0;i<batch.length;i+=3){
              const partial=await Promise.all(batch.slice(i,i+3).map(async([start,end])=>{
                try{const url=`calendars/${encodeURIComponent(cal)}?start=${encodeURIComponent(iso(start))}&end=${encodeURIComponent(iso(end))}`;
                  const raw=await this._hass.callApi('GET',url);return Array.isArray(raw)?raw:(raw?.events||[]);
                }catch{return [];}
              }));events.push(...partial.flat());
            }
            if(this._statsYear!==year)return;
            this._statsEvents=events;this._statsCache.set(`${cal}|${year}`,events);
          }
        }else this._statsEvents=[];
      }catch(err){this._error=`${this._st('loading')}: ${String(err?.message||err)}`;this._statsData=null;}
      finally{if(year===this._statsYear){this._statsLoading=false;this._render();}}
    }
    _statsCounts(){
      const counts=new Map((this._profile.types||[]).map(t=>[t.id,0]));const pending={};let unknown=0;
      const fin=this._profile.finance||fresh().finance;
      if(this._demo())return {counts,unknown:0,demo:true,pending};
      const index=this._index(this._statsEvents||[]),year=this._statsYear;
      for(let d=new Date(year,0,1);d.getFullYear()===year;d=addDays(d,1)){
        const en=this._entry(d,index);
        if(en.type&&counts.has(en.type.id)){
          counts.set(en.type.id,counts.get(en.type.id)+1);
          const day=dkey(d);
          if(!fin.confirmations?.[day]&&!fin.auto_posted?.[day]){
            for(const rule of fin.rules||[])if(rule.type_id===en.type.id&&!rule.paid_direct)pending[rule.account_id]=(pending[rule.account_id]||0)+Number(rule.amount||0);
            if(en.extra?.account_id)pending[en.extra.account_id]=(pending[en.extra.account_id]||0)+Number(en.extra.hours||0);
          }
        } else unknown++;
      }
      return {counts,unknown,demo:false,pending};
    }
    _statsModal(){
      const fin=this._profile.finance||fresh().finance, stats=this._statsData,tab=this._statsTab,year=this._statsYear;
      const a=fin.accounts||[],rules=fin.rules||[],rows=stats?.rows||[],voided=stats?.voided_rows||[],accById=Object.fromEntries(a.map(x=>[x.id,x]));
      const unit=u=>this._st(u==='d'?'dayUnit':u==='shift'?'shiftUnit':'hourUnit');
      const accountOpts=selected=>`<option value="">${E(this._st('noOverflow'))}</option>${a.map(v=>`<option value="${E(v.id)}" ${v.id===selected?'selected':''}>${E(v.name)}</option>`).join('')}`;
      const statsBody=()=>{
        if(!stats)return `<div class="stats-empty">${E(this._st('loading'))}</div>`;
        const {counts,unknown,demo,pending}=this._statsCounts();
        return `<p class="stats-help">${E(this._st('statsHint'))}</p>
          <div class="micro" style="margin:12px 0 8px">${this._lang()==='de'?'ARBEITSZEIT & MEHRARBEIT':'WORK TIME & OVERTIME'}</div>
          <div class="stat-grid">${stats.accounts.filter(x=>!x.annual_enabled).map(x=>{const n=Number(x.balance),max=Number(x.cap),ratio=x.cap?Math.min(100,Math.max(0,(n/max)*100)):0;
            return `<div class="stat-tile"><small>${E(x.name)}</small><strong>${E(this._statsMoney(x.balance))} <span style="font-size:12px">${E(unit(x.unit))}</span></strong><small>${E(this._st('opening'))}: ${E(this._statsMoney(x.opening_value))}${x.cap?' · '+E(this._st('limit'))+': '+E(this._statsMoney(x.cap)):''}</small>${x.cap?`<div class="stat-meter"><i style="width:${ratio}%"></i></div>`:''}${x.cap&&x.unit==='h'?`<small>${E(this._st('paidLabel'))}: ${E(this._statsMoney(x.paid_hours||0))} h · ${E(x.paid_shifts||0)} ${E(this._st('paidShiftCount'))} + ${E(this._statsMoney(x.paid_remainder||0))} h</small>`:''}<small>${E(this._st('pending'))}: ${E(this._statsMoney(stats.year_end_projection?.accounts?.find(y=>y.id===x.id)?(Number(stats.year_end_projection.accounts.find(y=>y.id===x.id).year_end)-Number(x.balance)):NaN))} ${E(unit(x.unit))}</small>${x.whole_units!==null?`<small>${E(x.whole_units)} ${E(this._st('full'))} + ${E(this._statsMoney(x.remainder))} ${E(unit(x.unit))}</small>`:''}</div>`;
          }).join('')||`<div class="stats-empty">${this._lang()==='de'?'Noch kein Arbeitszeitkonto eingerichtet.':'No work time account configured.'}</div>`}
          </div>
          ${stats.accounts.some(x=>x.annual_enabled)?`<div class="micro" style="margin:20px 0 8px">${this._lang()==='de'?'URLAUB & JAHRESANSPRÜCHE':'LEAVE & ANNUAL ENTITLEMENTS'}</div><div class="stat-grid">${stats.accounts.filter(x=>x.annual_enabled).map(x=>{const reserved=(stats.year_end_projection?.future_bookings||[]).filter(b=>b.account_id===x.id&&Number(b.amount)<0).reduce((n,b)=>n-Number(b.amount),0);return `<div class="stat-tile"><small>${E(x.name)}</small><strong>${E(this._statsMoney(Number(x.balance)-reserved))} <span style="font-size:12px">${E(unit(x.unit))} verfügbar</span></strong><small>${this._lang()==='de'?'Jahresanspruch':'Annual entitlement'}: ${E(this._statsMoney(x.annual_values?.entitlement||0))} · ${this._lang()==='de'?'Verbraucht':'Used'}: ${E(this._statsMoney(x.used||0))} · ${this._lang()==='de'?'Geplant':'Planned'}: ${E(this._statsMoney(reserved))} · ${this._lang()==='de'?'Aktueller Rest':'Current balance'}: ${E(this._statsMoney(x.balance))}</small></div>`}).join('')}</div>`:''}
          <div class="micro" style="margin:20px 0 10px">${this._lang()==='de'?'JAHRESABSCHLUSS · VORAUSSCHAU':'YEAR-END FORECAST'} · ${year}</div>
          <div class="stat-grid">${stats.accounts.filter(x=>!x.annual_enabled&&x.unit==='h').map(x=>`<div class="stat-tile"><small>${E(x.name)} · ${this._lang()==='de'?'voraussichtlich 31.12.':'projected Dec 31'}</small><strong>${stats.year_end_projection?.accounts?.find(f=>f.id===x.id)?E(this._statsMoney(stats.year_end_projection.accounts.find(f=>f.id===x.id).year_end))+' h':'–'}</strong><small>${this._lang()==='de'?'Ist':'Current'}: ${E(this._statsMoney(x.balance))} h · ${this._lang()==='de'?'Noch bis Jahresende (netto)':'Remaining until year-end (net)'}: ${E(this._statsMoney(year===new Date().getFullYear()&&stats.year_end_projection?.accounts?.find(f=>f.id===x.id)?(Number(stats.year_end_projection.accounts.find(f=>f.id===x.id).year_end)-Number(x.balance)):0))} h</small></div>`).join('')}</div>
          <p class="stats-help">${stats.year_end_projection?
            (this._lang()==='de'?`Berechnete Prognose mit Kontogrenzen und ${stats.year_end_projection.planned_bookings||0} geplanten Buchungen. ${stats.year_end_projection.complete_calendar?'Kalenderabfrage bis Jahresende erfolgreich.':'Achtung: Kalenderdaten bis Jahresende nicht vollständig – Wert kann zu niedrig sein.'}`:`Calculated forecast including limits; future calendar changes may affect it.`):
            (this._lang()==='de'?'Vorläufige Planungsrechnung ohne vollständige Kontogrenzen. Für das laufende Jahr liefert der HA-Prognosesensor den genaueren Wert.':'Preliminary forecast; the HA year-end sensor uses full cap calculations for the current year.')}</p>
          <div class="micro" style="margin:20px 0 10px">${E(this._st('count'))} · ${year}</div>
          ${demo?`<p class="stats-help">${E(this._st('noCalendar'))}</p>`:''}<div class="stat-grid">${(this._profile.types||[]).map(t=>`<div class="stat-tile" style="box-shadow:inset 3px 0 0 ${E(t.color)}"><small>${E(t.name)}</small><strong>${counts.get(t.id)||0}</strong></div>`).join('')}</div>
          <p class="stats-help">${E(this._st('unknown'))}: ${unknown} · ${E(this._st('unplanned'))}</p>
          ${stats.warnings.length?`<div class="alert" role="alert">${E(this._st('warnings'))}: ${stats.warnings.map(w=>`${w.date} · ${w.message} (${w.hours})`).map(E).join(' | ')}</div>`:''}`;
      };
      const accountsBody=()=>`<p class="stats-help">${E(this._st('yearSeparate'))}</p>
        ${a.map((x,i)=>({...x,_index:i})).filter(x=>!x.annual_enabled).map(x=>`<div class="stat-entry" data-stat-acc="${x._index}"><div class="stat-head"><span class="micro">${E(x.name)}</span><button class="action danger" data-action="stats-remove-account" data-id="${E(x.id)}">${E(this._st('remove'))}</button></div>
        <div class="formgrid"><div class="field"><label>${E(this._st('name'))}</label><input data-stat-field="name" maxlength="80" value="${E(x.name)}"></div><div class="field"><label>${E(this._st('unit'))}</label><select data-stat-field="unit">${[['h',this._st('hours')],['d',this._st('days')],['shift',this._st('shifts')]].map(([v,l])=>`<option value="${v}" ${v===x.unit?'selected':''}>${E(l)}</option>`).join('')}</select></div></div>
        <div class="formgrid"><div class="field"><label>${this._lang()==='de'?'Anfangswert / einmalige Saldoübernahme':'Initial balance / one-time carry-in'}</label><input data-stat-field="opening" inputmode="decimal" placeholder="${this._lang()==='de'?'Automatisch weiterführen':'Carry forward automatically'}" value="${E(x.opening?.[year]??'')}"><small class="smallhelp">${this._lang()==='de'?'Leer lassen: Stand aus dem Vorjahr automatisch fortführen. Keine jährliche Rücksetzung.':'Leave blank to carry forward the prior balance.'}</small></div><div class="field"><label>${E(this._st('cap'))}</label><input data-stat-field="cap" inputmode="decimal" value="${E(x.cap||'')}"></div></div>
        ${x.unit==='h'?`<p class="smallhelp">${E(this._st('paidHelp'))}</p><div class="field"><label>${E(this._st('paidShiftLength'))}</label><input data-stat-field="paid_shift_hours" inputmode="decimal" value="${E(x.paid_shift_hours||'8')}"></div>`:`<input type="hidden" data-stat-field="paid_shift_hours" value="${E(x.paid_shift_hours||'8')}">`}
        <input type="hidden" data-stat-field="overflow_id" value="${E(x.overflow_id||'')}"><input type="hidden" data-stat-field="overflow_mode" value="${E(x.overflow_mode||'partial')}">
        <input type="hidden" data-stat-field="factor" value="${E(x.factor||'1')}"><input type="hidden" data-stat-field="display_divisor" value="${E(x.display_divisor||'')}"></div>`).join('')||`<div class="stats-empty">${this._lang()==='de'?'Noch kein Arbeitszeitkonto vorhanden.':'No work time account yet.'}</div>`}
        <div class="stat-entry"><div class="micro">${E(this._st('autoTitle'))}</div><label class="settingsline"><input type="checkbox" id="stats-auto-enable" ${fin.auto_enabled?'checked':''}> ${E(this._st('autoSummary'))}</label><div class="field"><label>${E(this._st('autoStart'))}</label><input id="stats-auto-from" type="date" value="${E(fin.auto_from||dkey(addDays(new Date(),1)))}"></div><p class="smallhelp">${E(this._st('autoHint'))}</p></div><div class="actions"><button class="action" data-action="stats-add-account">＋ ${E(this._st('create'))}</button><button class="action primary" data-action="stats-save-accounts">${E(this._st('save'))}</button></div>`;
      const annualBody=()=>`<p class="stats-help">${E(this._st('annualHint'))}</p>
        ${a.map((x,i)=>({...x,_index:i})).filter(x=>x.annual_enabled).map((x)=>{const i=x._index;const v=x.annual?.[year]||{entitlement:'0',carry:'0',correction:'0'};
          const stat=stats?.accounts?.find(z=>z.id===x.id);
          return `<div class="stat-entry" data-annual-acc="${i}"><div class="stat-head"><b>${E(x.name)}</b><span class="badge">${E(unit(x.unit))}</span><button class="action danger" data-action="stats-remove-annual" data-id="${E(x.id)}">${E(this._st('remove'))}</button></div><div class="formgrid"><div class="field"><label>${E(this._st('name'))}</label><input data-annual-name maxlength="80" value="${E(x.name)}"></div><div class="field"><label>${E(this._st('unit'))}</label><select data-annual-unit>${[['d',this._st('days')],['h',this._st('hours')],['shift',this._st('shifts')]].map(([v,l])=>`<option value="${v}" ${x.unit===v?'selected':''}>${E(l)}</option>`).join('')}</select></div></div>
          <label class="settingsline allowance-carry"><input type="checkbox" data-annual-carry-forward ${x.carry_forward?'checked':''}> ${this._lang()==='de'?'Rest aus dem Vorjahr automatisch mitnehmen':'Automatically carry remaining allowance from previous year'}</label>
          <p class="smallhelp">${this._lang()==='de'?'Nur bei aktivierter Übernahme wird der verbliebene, positive Rest des Vorjahres übertragen. Der neue Jahresanspruch wird zusätzlich gerechnet.':'Only the positive unused balance of the previous year is transferred, in addition to the new allowance.'}</p>
          <div class="formgrid"><div class="field"><label>${E(this._st('entitlement'))}</label><input data-annual-field="entitlement" inputmode="decimal" value="${E(v.entitlement)}"></div>
          <div class="field" data-annual-manual-carry><label>${E(this._st('carry'))} (${this._lang()==='de'?'Übertrag aus dem Vorjahr':'Previous-year carry'})</label>
            <label class="settingsline"><input type="checkbox" data-annual-carry-override ${v.carry_override?'checked':''}> ${this._lang()==='de'?'Übertrag manuell festlegen':'Set carry manually'}</label>
            <input data-annual-field="carry" inputmode="decimal" value="${E(v.carry||'0')}" ${(x.carry_forward&&!v.carry_override)?'disabled':''}>
            <small class="smallhelp" data-annual-projected>${this._lang()==='de'?'Automatisch erwarteter Rest Vorjahr: ':'Projected carry: '}${E(this._statsMoney(stat?.annual_values?.carry??v.carry??0))} ${E(unit(x.unit))}. ${this._lang()==='de'?'Die Vorschau berücksichtigt noch geplante Tage.':'Future planned days are included.'}</small></div>
          <div class="field"><label>${E(this._st('correction'))}</label><input data-annual-field="correction" inputmode="decimal" value="${E(v.correction)}"></div>
          <div class="field"><label>${E(this._st('past'))} / ${E(this._st('year'))} ${year}</label><strong>${E(this._statsMoney(stat?.balance||'0'))}</strong><small>${this._lang()==='de'?'Verbraucht':'Used'}: ${E(this._statsMoney(stat?.used||'0'))} · ${this._lang()==='de'?'Noch nicht gebucht':'Not yet posted'}: ${E(this._statsMoney((stats?.year_end_projection?.future_bookings||[]).filter(b=>b.account_id===x.id).reduce((sum,b)=>sum-Number(b.amount||0),0)))}</small></div></div></div>`;}).join('')}
        <div class="actions"><button class="action" data-action="stats-add-annual">＋ ${E(this._st('annualAdd'))}</button><button class="action primary" data-action="stats-save-annual">${E(this._st('annualSave'))}</button></div>`;
      const rulesBody=()=>`<p class="stats-help">${E(this._st('ruleHint'))}</p>${rules.map((r,i)=>`<div class="stat-entry" data-stat-rule="${i}"><div class="stat-head"><span class="micro">${E(r.label||this._profile.types.find(t=>t.id===r.type_id)?.name||this._st('rules'))}</span><button class="action danger" data-action="stats-remove-rule" data-id="${E(r.id)}">${E(this._st('remove'))}</button></div><div class="formgrid"><div class="field"><label>${E(this._st('type'))}</label><select data-stat-field="type_id">${this._profile.types.map(t=>`<option value="${E(t.id)}" ${t.id===r.type_id?'selected':''}>${E(t.name)}</option>`).join('')}</select></div><div class="field"><label>${E(this._st('account'))}</label><select data-stat-field="account_id">${a.map(t=>`<option value="${E(t.id)}" ${t.id===r.account_id?'selected':''}>${E(t.name)}</option>`).join('')}</select></div></div><div class="formgrid"><div class="field"><label>${E(this._st('amount'))}</label><input data-stat-field="amount" inputmode="decimal" value="${E(r.amount)}"></div><div class="field"><label>${E(this._st('reason'))}</label><input data-stat-field="label" maxlength="80" value="${E(r.label||'')}"></div></div></div>`).join('')||`<p class="stats-help">${E(this._st('noRules'))}</p>`}<div class="actions"><button class="action" data-action="stats-add-rule" ${!a.length?'disabled':''}>＋ ${E(this._st('rules'))}</button><button class="action primary" data-action="stats-save-rules">${E(this._st('save'))}</button></div>`;
      const journalBody=()=>`<p class="stats-help">${E(this._st('ledgerHint'))}</p><label class="settingsline" style="margin:10px 0"><input type="checkbox" id="stats-show-voided" ${this._statsShowVoided?'checked':''}> ${this._lang()==='de'?'Stornierte Buchungen anzeigen':'Show cancelled bookings'} (${voided.length})</label><div class="stat-entry"><div class="micro">${E(this._st('newBooking'))}</div><div class="formgrid"><div class="field"><label>${E(this._st('date'))}</label><input type="date" id="stat-date" value="${E(this._statsYear===new Date().getFullYear()?dkey(new Date()):`${this._statsYear}-01-01`)}"></div><div class="field"><label>${E(this._st('account'))}</label><select id="stat-account">${a.map(x=>`<option value="${E(x.id)}">${E(x.name)}</option>`).join('')}</select></div></div><div class="formgrid"><div class="field"><label>${E(this._st('amount'))} (+/−)</label><input id="stat-amount" inputmode="decimal" placeholder="0,25"></div><div class="field"><label>${E(this._st('reason'))}</label><input id="stat-label" maxlength="120" placeholder="z. B. Korrektur / Resturlaub"></div></div><div class="actions"><button class="action primary" data-action="stats-post-manual" ${a.length?'':'disabled'}>＋ ${E(this._st('post'))}</button></div></div>
        <div class="stat-scroll"><table class="stats-table"><thead><tr><th>${E(this._st('date'))}</th><th>${E(this._st('reason'))}</th><th>${E(this._st('account'))}</th><th>${E(this._st('amount'))}</th><th></th></tr></thead><tbody>${rows.length||(this._statsShowVoided&&voided.length)?rows.concat(this._statsShowVoided?voided.map(v=>({...v,void:true,balance:'',overflow:false})):[]).sort((a,b)=>a.date.localeCompare(b.date)).reverse().map(r=>`<tr><td>${E(this._pretty(fromKey(r.date),{day:'2-digit',month:'2-digit',year:'numeric'}))}</td><td>${E(r.label)}${r.void?' (storniert)':''}</td><td>${E(r.account_id==='__paid__'?this._st('paidLabel'):(accById[r.account_id]?.name||this._st('unknown')))}</td><td class="stats-numeric">${E(Number(r.amount)>0?'+':'')}${E(this._statsMoney(r.amount))}</td><td>${!r.overflow&&!r.void&&r.origin==='manual'?`<button class="action danger" data-action="stats-void-manual" data-id="${E(r.id)}">✕</button>`:''}</td></tr>`).join(''):`<tr><td colspan="5">${E(this._st('noEntries'))}</td></tr>`}</tbody></table></div>`;
      return `<div class="veil" data-action="backdrop"><div class="dialog stats-dialog" role="dialog" aria-modal="true"><div class="dlghead"><div><div class="micro">SHIFTDECK / ${E(this._st('title'))}</div><div class="dlgtitle">${E(this._st('title'))}</div></div><button class="ico" data-action="close" aria-label="${E(this._st('close'))}">✕</button></div>
        ${this._error?`<div class="alert" role="alert">${E(this._error)}</div>`:''}
        <div class="stat-head"><label>${E(this._st('year'))} <input id="stats-year" type="number" min="2020" max="2100" style="width:100px;margin-left:8px" value="${year}"></label><small class="muted">${this._statsLoading?E(this._st('loading')):''}</small></div>
        <div class="stats-tabs">${[['overview','overview'],['accounts','accounts'],['annual','annual'],['journal','journal']].map(([value,k])=>`<button class="tab ${tab===value?'selected':''}" data-action="stats-tab" data-tab="${value}">${E(this._st(k))}</button>`).join('')}</div>
        ${tab==='overview'?statsBody():tab==='accounts'?accountsBody():tab==='annual'?annualBody():tab==='rules'?rulesBody():journalBody()}
        <div class="actions"><button class="action" data-action="close">${E(this._st('close'))}</button></div>
      </div></div>`;
    }
    _diagnosticText(data=this._diagData){
      const de=this._lang()==='de';
      if(!data)return de?'Noch keine Diagnose verfügbar.':'No diagnostics loaded.';
      const d=data.diagnostics||{},year=data.year||this._statsYear,accounts=data.accounts||[],f=data.year_end_projection||{};
      const lines=[`ShiftDeck ${VERSION} | ${new Date().toISOString()} | Jahr ${year} | Profilversion ${d.revision??'?'}`,
        `Kalender: ${d.calendar||'-'} | automatische Buchungen: ${d.auto_enabled?'aktiv':'aus'} | ab: ${d.auto_from||'-'}`,
        `Jahreskalender vollständig: ${d.complete_calendar===null?'unbekannt':d.complete_calendar?'ja':'nein'}`,
        `Buchungen: ${d.active_entries?.length||0} aktiv, ${d.voided_entries?.length||0} storniert; automatisch verarbeitet: ${d.auto_processed?.length||0}`,''];
      for(const a of accounts){
        const p=f.accounts?.find(x=>x.id===a.id);
        lines.push(`KONTO ${a.name} [${a.unit}]: Anfang=${a.opening_value}, Ist=${a.balance}, Prognose=${p?.year_end??'nicht verfügbar'}, Delta=${p?(Number(p.year_end)-Number(a.balance)).toFixed(4):'?'}, Bezahlt=${a.paid_hours??'0'}`);
      }
      lines.push('','AUTOMATISCH BEREITS VERARBEITETE TAGE:');
      for(const day of d.auto_processed||[])lines.push(day);
      lines.push('','AKTIVE BUCHUNGEN:');
      for(const e of d.active_entries||[])lines.push(`${e.date} | ${e.label} | ${e.amount} | ${e.paid_direct?'Direkte Mehrarbeit':'AZK/Kontingent'} | ${e.origin} | ${e.account_id}`);
      lines.push('','STORNIERTE BUCHUNGEN (nicht berechnet):');
      for(const e of d.voided_entries||[])lines.push(`${e.date} | ${e.label} | ${e.amount} | ${e.account_id}`);
      lines.push('','BERECHNETE KONTOBUCHUNGEN (inkl. Obergrenze):');
      for(const r of d.ledger_rows||[])lines.push(`${r.date} | ${r.label} | ${r.amount} | Saldo=${r.balance||'-'} | ${r.account_id}`);
      lines.push('','KÜNFTIGE BUCHUNGEN (Prognose):');
      for(const e of d.future_bookings||[])lines.push(`${e.date} | ${e.label} | ${e.amount} | ${e.paid_direct?'MA':'AZK/Kontingent'} | ${e.account_id}`);
      lines.push('','ÜBERSPRUNGENE TERMINBUCHUNGEN:');
      for(const e of d.skipped_future||[])lines.push(`${e.date} | ${e.reason}`);
      lines.push('','EREIGNISSE / FEHLER (seit HA-Start):');
      for(const e of d.operational_events||[])lines.push(`${e.at} | ${e.level} | ${e.message}`);
      for(const w of d.warnings||[])lines.push(`WARNUNG ${w.date} | ${w.message}`);
      return lines.join('\n');
    }
    _diagnosticsModal(){
      const de=this._lang()==='de',data=this._diagData,d=data?.diagnostics||{},f=data?.year_end_projection||{};
      const fmt=v=>E(this._statsMoney(v));
      const acc=(data?.accounts||[]).map(a=>{
        const p=f.accounts?.find(x=>x.id===a.id);
        const delta=p?(Number(p.year_end)-Number(a.balance)):null;
        return `<div class="diag-item"><small>${E(a.name)} (${E(a.unit)})</small><strong>${fmt(a.balance)}</strong><small>${de?'Anfang':'Opening'}: ${fmt(a.opening_value)} · ${de?'Prognose':'Forecast'}: ${p?fmt(p.year_end):'–'} · Δ ${delta===null?'–':fmt(delta)}</small></div>`;
      }).join('');
      const table=(list,cols=4)=>`<div class="diag-scroll"><table class="diag-table"><thead><tr><th>${de?'Datum':'Date'}</th><th>${de?'Buchungsgrund':'Reason'}</th><th>${de?'Wert':'Amount'}</th><th>${de?'Typ/Status':'Type/status'}</th></tr></thead><tbody>${(list||[]).map(x=>`<tr><td>${E(/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?this._pretty(fromKey(x.date),{day:'2-digit',month:'2-digit',year:'numeric'}):(x.date||x.at||''))}</td><td>${E(x.label||x.message||x.reason||'')}</td><td>${E(x.amount||'')}</td><td>${E(x.origin||x.level||(x.paid_direct?'MA':'AZK')||'')}</td></tr>`).join('')||`<tr><td colspan="4">–</td></tr>`}</tbody></table></div>`;
      const errorCount=(d.operational_events||[]).filter(x=>['error','warning'].includes(x.level)).length;
      return `<div class="veil" data-action="backdrop"><div class="dialog diag-dialog" role="dialog" aria-modal="true"><div class="dlghead"><div><div class="micro">SHIFTDECK / ${de?'DIAGNOSE':'DIAGNOSTICS'}</div><div class="dlgtitle">${de?'Berechnungs- & Fehlerprotokoll':'Calculation & error log'}</div></div><button class="ico" data-action="close" aria-label="${E(this._t('close'))}">✕</button></div>
        ${this._diagError?`<div class="alert" role="alert">${E(this._diagError)}</div>`:''}
        ${!data?`<p class="help">${de?'Diagnosedaten werden geladen …':'Loading diagnostics …'}</p>`:`
        <div class="diag-section"><h3>${de?'Kontenübersicht · '+data.year:'Accounts · '+data.year}</h3><div class="diag-grid">${acc}</div><p class="diag-muted">${de?'Profilversion':'Profile revision'} ${E(d.revision)} · ${de?'Automatik':'Auto-posting'} ${d.auto_enabled?'AN':'AUS'} · ${de?'ab':'from'} ${E(d.auto_from||'–')} · ${de?'Kalender':'Calendar'} ${E(d.calendar||'–')}</p>${d.complete_calendar===false?`<p class="diag-warn">${de?'Achtung: Kalenderdaten bis Jahresende möglicherweise unvollständig.':'Warning: year-end calendar may be incomplete.'}</p>`:''}</div>
        <details class="diag-section"><summary>${de?'Aktive Buchungen':'Active postings'} (${(d.active_entries||[]).length})</summary>${table(d.active_entries)}</details>
        <details class="diag-section"><summary>${de?'Berechnete Kontobewegungen':'Calculated ledger rows'}</summary>${table(d.ledger_rows)}</details>
        <details class="diag-section"><summary>${de?'Noch geplante Buchungen':'Remaining planned entries'} (${f.planned_bookings??0})</summary>${table(d.future_bookings)}</details>
        <details class="diag-section"><summary>${de?'Automatisch verbuchte Tage':'Automatically processed days'} (${(d.auto_processed||[]).length})</summary><p class="diag-muted">${E((d.auto_processed||[]).map(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)?this._pretty(fromKey(x),{day:'2-digit',month:'2-digit',year:'numeric'}):x).join(', ')||'–')}</p></details>
        <details class="diag-section"><summary>${de?'Übersprungene / bereits berücksichtigte Tage':'Skipped / already processed days'}</summary>${table(d.skipped_future)}</details>
        <details class="diag-section"><summary>${de?'Stornierte Buchungen (nicht im Saldo)':'Cancelled postings (excluded from balance)'} (${(d.voided_entries||[]).length})</summary>${table(d.voided_entries)}</details>
        <details class="diag-section" ${errorCount?'open':''}><summary>${de?'Fehler & Systemereignisse':'Errors & system events'} (${errorCount})</summary>${table(d.operational_events)}</details>
        `}<div class="actions"><button class="action" data-action="diagnostics-refresh">↻ ${de?'Aktualisieren':'Refresh'}</button><button class="action" data-action="diagnostics-copy" ${!data?'disabled':''}>⧉ ${de?'Protokoll kopieren':'Copy log'}</button><button class="action" data-action="diagnostics-export" ${!data?'disabled':''}>⇩ ${de?'TXT exportieren':'Export TXT'}</button><button class="action primary" data-action="close">${E(this._t('close'))}</button></div></div></div>`;
    }
    async _loadDiagnostics(){
      this._diagError='';
      try{
        this._diagData=await this._hass.callWS({type:'shiftdeck/get_statistics',profile:this._config.profile||'default',year:this._statsYear});
      }catch(err){this._diagError=String(err?.message||err);}
      if(this._modal?.kind==='diagnostics')this._render();
    }
    _statsReadAccounts(){
      const f=clone(this._profile.finance||fresh().finance);let invalid=false;
      this.shadowRoot.querySelectorAll('[data-stat-acc]').forEach(el=>{const idx=Number(el.dataset.statAcc),account=f.accounts[idx];if(!account)return;
        const get=k=>el.querySelector(`[data-stat-field="${k}"]`)?.value??'';
        account.name=get('name').trim();account.unit=get('unit');account.cap=this._statsNormalize(get('cap'));
        const openingRaw=get('opening').trim();account.opening={...(account.opening||{})};
        if(openingRaw==='')delete account.opening[this._statsYear];
        else account.opening[this._statsYear]=this._statsNormalize(openingRaw);
        account.overflow_id=get('overflow_id');account.overflow_mode=get('overflow_mode');account.factor=this._statsNormalize(get('factor'));account.display_divisor=this._statsNormalize(get('display_divisor'));account.paid_shift_hours=this._statsNormalize(get('paid_shift_hours')); 
        if(!account.name||(openingRaw!==''&&!this._statsValidNumber(openingRaw))||!['cap','factor','display_divisor','paid_shift_hours'].every(k=>this._statsValidNumber(account[k],k!=='factor'&&k!=='paid_shift_hours'))||Number(account.factor)<=0||Number(account.paid_shift_hours)<=0||(account.cap&&Number(account.cap)<0))invalid=true;
      });
      f.auto_enabled=!!this.shadowRoot.getElementById('stats-auto-enable')?.checked;
      f.auto_from=f.auto_enabled?(this.shadowRoot.getElementById('stats-auto-from')?.value||''):(f.auto_from||'');
      if(f.auto_enabled&&!f.auto_from){this._error='Startdatum für automatische Buchungen fehlt.';return null;}
      if(invalid){this._error=this._st('invalid');return null;}return f;
    }
    _statsReadAnnual(){
      const f=clone(this._profile.finance||fresh().finance);let invalid=false;
      this.shadowRoot.querySelectorAll('[data-annual-acc]').forEach(el=>{
        const idx=Number(el.dataset.annualAcc),a=f.accounts[idx];if(!a)return;
        a.name=(el.querySelector('[data-annual-name]')?.value||'').trim();
        a.unit=el.querySelector('[data-annual-unit]')?.value||a.unit;
        if(!a.name||a.name.length>80)invalid=true;
        const values={};for(const k of ['entitlement','carry','correction']){
          const val=el.querySelector(`[data-annual-field="${k}"]`)?.value||'0';
          if(!this._statsValidNumber(val))invalid=true;
          values[k]=this._statsNormalize(val);
        }
        values.carry_override=!!el.querySelector('[data-annual-carry-override]')?.checked;
        a.annual={...(a.annual||{}),[this._statsYear]:values};
        a.carry_forward=!!el.querySelector('[data-annual-carry-forward]')?.checked;
        a.annual_enabled=true;
      });
      if(invalid){this._error='Bitte gültige Dezimalwerte für Jahreskontingente eingeben.';return null;}
      return f;
    }
    _statsReadRules(){
      const f=clone(this._profile.finance||fresh().finance);let invalid=false;
      this.shadowRoot.querySelectorAll('[data-stat-rule]').forEach(el=>{const idx=Number(el.dataset.statRule),r=f.rules[idx];if(!r)return;
        const get=k=>el.querySelector(`[data-stat-field="${k}"]`)?.value??'';
        r.type_id=get('type_id');r.account_id=get('account_id');r.amount=this._statsNormalize(get('amount'));r.label=get('label').trim();
        if(!this._statsValidNumber(r.amount))invalid=true;
      });
      if(invalid){this._error=this._st('invalid');return null;}return f;
    }
    async _statsSave(finance,closeOnSuccess=false){
      const profile=clone(this._profile);profile.finance=finance;
      const ok=await this._persist(profile,{modalAfterSuccess:closeOnSuccess?null:{kind:'stats'}});
      if(ok&&!closeOnSuccess)await this._loadStatistics();return ok;
    }
    _showStatsError(message){
      this._error=message;
      const dlg=this.shadowRoot.querySelector('.stats-dialog');
      if(!dlg)return;
      let alert=dlg.querySelector('.alert');
      if(!alert){alert=document.createElement('div');alert.className='alert';alert.setAttribute('role','alert');dlg.querySelector('.dlghead')?.after(alert);}
      alert.textContent=message;
    }
    async _statsAction(action,btn){
      const id=btn.dataset.id;
      if(action==='stats-open'){
        this._statsYear=this._cursor.getFullYear();this._statsTab='overview';this._statsData=null;this._error='';this._modal={kind:'stats'};this._render();await this._loadStatistics();return;
      }
      if(action==='stats-tab'){this._statsTab=btn.dataset.tab;this._error='';this._render();return;}
      if(action==='stats-book-day'||action==='stats-cancel-day'){
        const date=this._modal?.day;if(!date)return;
        if(action==='stats-book-day'){
          const draft=this._readDayDraft();this._dayDraft=draft;
          if(!this._validateDayDraft(draft,true))return;
          if(!window.confirm(this._st('confirmPosting')))return;
          await this._saveDayDraft(draft,true,true);return;
        }
        try{
          const current=await this._hass.callWS({type:'shiftdeck/get_profile',profile:this._config.profile||'default'});
          this._profile={...fresh(),...current};
          await this._hass.callWS({type:'shiftdeck/book_day',profile:this._config.profile||'default',expected_revision:this._profile.revision||0,day:date,action:'cancel',type_id:'',extra:{}});
          const latest=await this._hass.callWS({type:'shiftdeck/get_profile',profile:this._config.profile||'default'});
          this._profile={...fresh(),...latest};this._statsData=null;this._error='';this._modal=this._afterDaySave();this._dayDraft=null;this._render();
          window.dispatchEvent(new CustomEvent('shiftdeck-profile-changed',{detail:{profile:this._config.profile||'default'}}));
        }catch(err){this._showDayError(String(err?.message||err));}
        return;
      }
      if(this._modal?.kind!=='stats')return;
      const fin=clone(this._profile.finance||fresh().finance);
      if(action==='stats-add-account'){
        const read=this._statsReadAccounts();if(!read){this._render();return;}
        read.accounts.push({id:'a_'+Date.now().toString(36),name:'Neues Konto',unit:'h',opening:{[this._statsYear]:'0'},cap:'',overflow_id:'',overflow_mode:'partial',factor:'1',display_divisor:'',paid_shift_hours:'8'});
        await this._statsSave(read);return;
      }
      if(action==='stats-save-accounts'){const read=this._statsReadAccounts();if(read)await this._statsSave(read,true);else this._render();return;}
      if(action==='stats-remove-account'){
        const used=fin.rules.some(r=>r.account_id===id)||fin.entries.some(e=>e.account_id===id)||fin.accounts.some(a=>a.overflow_id===id)||Object.values(this._profile.overrides||{}).some(o=>o.extra?.account_id===id);
        if(used){this._error='Konto ist noch mit Buchungen, Regeln oder einer Tageskorrektur verknüpft.';this._render();return;}
        if(!window.confirm(this._st('confirmDelete')))return;
        fin.accounts=fin.accounts.filter(a=>a.id!==id);await this._statsSave(fin);return;
      }
      if(action==='stats-remove-annual'){const account=fin.accounts.find(x=>x.id===id&&x.annual_enabled);if(!account)return;const linked=(fin.rules||[]).some(r=>r.account_id===id)||(fin.entries||[]).some(e=>e.account_id===id)||(fin.accounts||[]).some(a=>a.overflow_id===id)||Object.values(this._profile.overrides||{}).some(o=>o.extra?.account_id===id);if(linked){this._showStatsError('Dieser Jahresanspruch ist noch mit Buchungen oder Schichttypen verknüpft. Bitte zuerst die Zuordnung entfernen.');return;}if(!window.confirm('Jahresanspruch „'+account.name+'“ endgültig löschen?'))return;fin.accounts=fin.accounts.filter(a=>a.id!==id);await this._statsSave(fin);return;}
      if(action==='stats-add-annual'){
        const read=this._statsReadAnnual();if(!read){this._render();return;}
        read.accounts.push({id:'a_'+Date.now().toString(36),name:this._lang()==='de'?'Neuer Jahresanspruch':'New annual entitlement',unit:'d',opening:{},annual_enabled:true,annual:{[this._statsYear]:{entitlement:'0',carry:'0',correction:'0'}},cap:'',overflow_id:'',overflow_mode:'partial',factor:'1',display_divisor:'',paid_shift_hours:'8'});
        await this._statsSave(read);return;
      }
      if(action==='stats-convert-annual'){
        const id=this.shadowRoot.getElementById('stats-convert-account')?.value||'';
        if(!id){this._showStatsError('Bitte ein Konto auswählen.');return;}
        const selected=fin.accounts.find(x=>x.id===id);
        if(!selected)return;
        if(!window.confirm(`Soll „${selected.name}“ künftig für das gewählte Jahr als Jahreskontingent verwaltet werden? Der normale Anfangssaldo wird für dieses Konto dann nicht mehr verwendet.`))return;
        selected.annual_enabled=true;
        selected.annual={...(selected.annual||{}),[this._statsYear]:{entitlement:selected.opening?.[this._statsYear]||'0',carry:'0',correction:'0'}};
        await this._statsSave(fin);return;
      }
      if(action==='stats-save-annual'){const read=this._statsReadAnnual();if(read)await this._statsSave(read,true);else this._render();return;}
      if(action==='stats-add-rule'){
        if(!fin.accounts.length){this._error=this._st('missingAccount');this._render();return;}
        const read=this._statsReadRules();if(!read){this._render();return;}
        read.rules.push({id:'r_'+Date.now().toString(36),type_id:this._profile.types[0]?.id,account_id:fin.accounts[0].id,amount:'0',label:''});await this._statsSave(read);return;
      }
      if(action==='stats-save-rules'){const read=this._statsReadRules();if(read)await this._statsSave(read,true);else this._render();return;}
      if(action==='stats-remove-rule'){
        if(!window.confirm(this._st('confirmDelete')))return;
        fin.rules=fin.rules.filter(r=>r.id!==id);await this._statsSave(fin);return;
      }
      if(action==='stats-post-manual'){
        const get=k=>this.shadowRoot.getElementById(k)?.value||'';
        const day=get('stat-date'),accountId=get('stat-account'),value=get('stat-amount'),label=get('stat-label').trim();
        if(!/^20\d\d-\d\d-\d\d$/.test(day)){this._showStatsError('Bitte ein gültiges Datum auswählen.');return;}
        if(!fin.accounts.some(a=>a.id===accountId)){this._showStatsError('Bitte ein Zeitkonto auswählen.');return;}
        if(!this._statsValidNumber(value)){this._showStatsError('Bitte gültige Stunden eingeben, z. B. 1,5 oder -0,25.');return;}
        if(!label){this._showStatsError('Bitte einen Buchungsgrund eingeben.');return;}
        fin.entries.push({id:'tx_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8),date:day,account_id:accountId,amount:this._statsNormalize(value),label,origin:'manual',source_day:'',void:false});
        await this._statsSave(fin,true);return;
      }
      if(action==='stats-void-manual'){
        if(!window.confirm(this._st('confirmDelete')))return;
        const entry=fin.entries.find(e=>e.id===id&&e.origin==='manual');if(!entry)return;
        entry.void=true;await this._statsSave(fin);return;
      }
    }

    _settingsInit(){
      if(!this._settingsDraft){this._settingsDraft=clone(this._profile);this._settingsBase=clone(this._profile);}
      if(!Number.isInteger(this._settingsSelected))this._settingsSelected=0;
      this._settingsSelected=Math.min(this._settingsSelected,Math.max(0,this._settingsDraft.types.length-1));
    }
    _settingsStash(){
      if(!this._settingsDraft)return;
      const t=this._settingsDraft.types[this._settingsSelected];
      if(!t)return;
      const form=this.shadowRoot.querySelector('.shift-fields');if(!form)return;
      for(const f of ['name','short','color','match','start','end']){
        const input=form.querySelector(`[data-shift-field="${f}"]`);if(input)t[f]=input.value;
      }
      const cycle=form.querySelector('[data-shift-field="repeat_days"]');
      if(cycle)t.repeat_days=form.querySelector('[data-shift-field="repeat_mode"]')?.value==='on' ? (Number(cycle.value)||0):0;
      const mode=form.querySelector('[data-shift-field="posting_mode"]');
      const qty=form.querySelector('[data-shift-field="posting_amount"]');
      const account=form.querySelector('[data-shift-field="posting_account"]');
      const annual=form.querySelector('[data-shift-field="annual_account"]');
      const annualAmount=form.querySelector('[data-shift-field="annual_amount"]');
      if(mode)t._posting_mode=mode.value;
      if(qty)t._posting_amount=qty.value;
      if(account)t._posting_account=account.value;
      if(annual)t._annual_account=annual.value;
      if(annualAmount)t._annual_amount=annual?.value?annualAmount.value:'';
      const prefer=this.shadowRoot.getElementById('prefer-calendar');
      const holiday=this.shadowRoot.getElementById('holiday-calendar');
      const external=this.shadowRoot.getElementById('external-calendar-enabled');
      const sourceCalendar=this.shadowRoot.getElementById('shift-source-calendar');
      if(sourceCalendar)this._settingsDraft.settings.calendar_entity=sourceCalendar.value;
      if(external)this._settingsDraft.settings.calendar_enabled=external.checked;
      if(prefer)this._settingsDraft.settings.prefer_calendar=prefer.checked;
      if(holiday)this._settingsDraft.settings.holiday_calendar=holiday.value;
    }
    _settingsModal(){
      this._settingsInit();
      const p=this._settingsDraft,types=p.types,i=this._settingsSelected,t=types[i];
      const current=(p.finance?.rules||[]).find(r=>r.id==='direct_'+t?.id)||(p.finance?.rules||[]).find(r=>r.type_id===t?.id&&(p.finance?.accounts||[]).some(a=>a.id===r.account_id&&a.unit==='h'&&!a.annual_enabled));
      const mode=t? (t._posting_mode??(!current?'none':current.paid_direct?'paid':Number(current.amount)<0?'debit':'credit')):'none';
      const amt=t? (t._posting_amount??(current?String(Math.abs(Number(current.amount))):'0')):'0';
      const account=t? (t._posting_account??(current?.account_id||'')):'';
      const de=this._lang()==='de';
      const accounts=(p.finance?.accounts||[]).filter(a=>a.unit==='h'&&!a.annual_enabled);
      const annualAccounts=(p.finance?.accounts||[]).filter(a=>a.annual_enabled);
      const currentAnnual=t?((p.finance?.rules||[]).find(r=>r.id==='annual_'+t.id)||(p.finance?.rules||[]).find(r=>r.type_id===t.id&&(p.finance?.accounts||[]).some(a=>a.id===r.account_id&&a.annual_enabled))):null;
      const annualId=t?(t._annual_account??currentAnnual?.account_id??''):'';
      const annualAmount=t?(t._annual_amount??(currentAnnual?String(Math.abs(Number(currentAnnual.amount))):'1')):'';
      const input=(field,type='text',extra='')=>`<input data-shift-field="${field}" type="${type}" value="${E(t?.[field]||'')}" ${extra}>`;
      const sel=(v,label)=>`<option value="${v}" ${mode===v?'selected':''}>${label}</option>`;
      const body=t?`<section class="shift-section"><div class="shift-section-title">01 · ${de?'Schichttyp':'Shift type'}</div><div class="shift-fields-grid"><div class="field"><label>${E(this._t('name'))}</label>${input('name','text','maxlength="80"')}</div><div class="field"><label>${E(this._t('short'))}</label>${input('short','text','maxlength="12"')}</div><div class="field"><label>${E(this._t('color'))}</label>${input('color','color')}</div><div class="field"><label>${E(this._t('calendarTerms'))}</label>${input('match','text','maxlength="500"')}</div></div></section>
      <section class="shift-section"><div class="shift-section-title">02 · ${de?'Schichtzeiten':'Shift times'}</div><div class="shift-fields-grid"><div class="field"><label>${E(this._t('defaultStart'))}</label>${input('start','time')}</div><div class="field"><label>${E(this._t('defaultEnd'))}</label>${input('end','time')}</div></div><p class="shift-compact-help" data-shift-overnight>${t.start&&t.end&&timeMins(t.end)<timeMins(t.start)?(de?'↪ Schichtende am Folgetag (+1 Tag).':'↪ Shift ends on the following day (+1 day).'):(de?'Leer lassen, wenn dieser Typ keine festen Uhrzeiten hat.':'Leave blank if this shift has no fixed hours.')}</p></section>
      <section class="shift-section"><div class="shift-section-title">03 · ${de?'Wiederholung':'Repeat interval'}</div><div class="field"><label>${de?'Standardwiederholung im Monatsplaner':'Default recurrence in monthly planner'}</label><select data-shift-field="repeat_mode"><option value="off" ${!t.repeat_days?'selected':''}>${de?'Keine Wiederholung':'No repeat'}</option><option value="on" ${t.repeat_days?'selected':''}>${de?'Wiederholt sich alle X Tage':'Repeat every X days'}</option></select></div><div class="field shift-repeat-amount" ${t.repeat_days?'':'hidden'} style="max-width:240px;margin-top:10px"><label>${de?'Abstand (Tage)':'Every (days)'}</label><input data-shift-field="repeat_days" type="number" min="1" max="3660" value="${E(t.repeat_days||28)}"></div><p class="shift-compact-help">${de?'Beginnt erst, wenn du den Typ an einem Datum im Monatsplaner einträgst. Gilt bis Jahresende. Einzelne Tagesänderungen unterbrechen die Serie nicht.':'Starts when placed on a day. Ends on December 31; single-day changes do not break the series.'}</p></section>
      <section class="shift-section"><div class="shift-section-title">04 · ${de?'Automatische Stundenbuchung':'Automatic posting'}</div><div class="field"><label>${de?'Was bewirkt diese Schicht?':'Posting type'}</label><select data-shift-field="posting_mode">${sel('none',de?'Keine Buchung':'No posting')}${sel('credit',de?'Arbeitszeitkonto gutschreiben (+)':'Credit work time (+)')}${sel('debit',de?'Arbeitszeitkonto abbauen (−)':'Deduct work time (−)')}${sel('paid',de?'Direkt bezahlte Mehrarbeit (MA)':'Directly paid overtime')}</select></div>
      <div class="shift-posting-fields" ${mode==='none'?'hidden':''}><div class="shift-fields-grid" style="margin-top:12px"><div class="field"><label>${de?'Stunden je Schicht (auch 0,25)':'Hours per shift (e.g. 0.25)'}</label><input data-shift-field="posting_amount" inputmode="decimal" value="${E(amt)}"></div><div class="field"><label>${de?'Arbeitszeitkonto':'Work time account'}</label><select data-shift-field="posting_account">${accounts.map(a=>`<option value="${E(a.id)}" ${a.id===(account||accounts[0]?.id)?'selected':''}>${E(a.name)}</option>`).join('')}</select></div></div><p class="shift-compact-help">${mode==='paid'?(de?'Mehrarbeit wird direkt bezahlt und niemals dem Zeitkonto gutgeschrieben.':'Paid overtime does not credit work time.'):de?'Gilt automatisch nach Schichtende, wenn die Automatik aktiviert wurde.':'Automatically posted after shift end if enabled.'}</p></div>
      ${!accounts.length?`<p class="smallhelp">${de?'Bitte zuerst unter Statistik ein Arbeitszeitkonto anlegen.':'Create a work time account in Statistics first.'}</p>`:''}</section><section class="shift-section"><div class="shift-section-title">05 · ${de?'Jahresansprüche automatisch abbuchen':'Annual allowances'}</div><div class="field"><label>${de?'Anspruch bei dieser Schicht abbuchen':'Deduct annual allowance'}</label><select data-shift-field="annual_account"><option value="">${de?'Keinen Jahresanspruch abbuchen':'No allowance deduction'}</option>${annualAccounts.map(a=>`<option value="${E(a.id)}" ${a.id===annualId?'selected':''}>${E(a.name)}</option>`).join('')}</select></div><div class="field shift-annual-amount" ${annualId?'':'hidden'}><label>${de?'Verbrauch pro Schicht (Tage / Einheiten)':'Amount per shift'}</label><input data-shift-field="annual_amount" inputmode="decimal" value="${E(annualId?annualAmount:'')}"></div><p class="smallhelp">${de?'Geplante Tage werden in der Jahresprognose berücksichtigt; nach Schichtende automatisch abgebucht.':'Planned days are projected; completed shifts are booked automatically.'}</p>${annualId&&mode!=='none'?`<p class="shift-compact-help" style="color:#f4bf72">${de?'Achtung: Dieser Schichttyp bucht zusätzlich '+E(amt)+' Stunden ins Arbeitszeitkonto. Für reinen Urlaub/Zeitausgleich oben „Keine Buchung“ auswählen.':'Warning: This shift type also changes the work time account by '+E(amt)+' hours. Select “No posting” above for leave-only shifts.'}</p>`:''}</section>`:`<p class="help">${de?'Noch keine Schichttypen vorhanden.':'No shift types available.'}</p>`;
      return `<div class="veil" data-action="backdrop"><div class="dialog shift-workspace" role="dialog" aria-modal="true"><div class="dlghead"><div><div class="micro">SHIFTDECK · ${de?'VERWALTUNG':'CONFIGURATION'}</div><div class="dlgtitle">${E(this._t('typesTitle'))}</div></div><button class="ico" data-action="close" title="${E(this._t('close'))}">✕</button></div>
      ${this._error?`<div class="alert">${E(this._error)}</div>`:''}<details class="shift-global-calendar"><summary>${de?'Globale Kalendereinstellungen (alle Schichtarten)':'Global calendar settings (all shift types)'}</summary><div class="shift-global-fields">
<div class="shift-section-title">${de?'Externe Schichtplanung (optional)':'External shift calendar (optional)'}</div><label class="settingsline"><input id="external-calendar-enabled" type="checkbox" ${p.settings?.calendar_enabled?'checked':''}> ${de?'Externen Schichtkalender verwenden (optional)':'Use external shift calendar (optional)'}</label><p class="smallhelp">${de?'Für deinen internen Schichtplan ausgeschaltet lassen. Ohne externen Kalender gibt es keine Kalenderabrufe oder Kalenderfehler.':'Leave off for internally managed shifts.'}</p><div id="external-calendar-config" ${p.settings?.calendar_enabled?'':'hidden'}><div class="field"><label>${de?'Externer Schichtkalender':'External shift calendar'}</label><select id="shift-source-calendar"><option value="">${de?'Kein externer Kalender':'No external calendar'}</option>${Object.keys(this._hass?.states||{}).filter(k=>k.startsWith('calendar.')&&k!=='calendar.shiftdeck_dienstplan').sort().map(k=>`<option value="${E(k)}" ${p.settings?.calendar_entity===k?'selected':''}>${E(this._hass.states[k].attributes.friendly_name||k)}</option>`).join('')}</select></div><label class="settingsline"><input id="prefer-calendar" type="checkbox" ${p.settings?.prefer_calendar?'checked':''}> ${E(this._t('preferCalendar'))}</label></div><div class="field"><label>${E(this._t('holidayCalendar'))}</label><select id="holiday-calendar"><option value="">${E(this._t('holidaySelect'))}</option>${Object.keys(this._hass?.states||{}).filter(k=>k.startsWith('calendar.')).sort().map(k=>`<option value="${E(k)}" ${p.settings?.holiday_calendar===k?'selected':''}>${E(this._hass.states[k].attributes.friendly_name||k)}</option>`).join('')}</select></div></div></details><div class="shift-workspace-layout"><aside class="shift-sidebar"><div class="micro">${de?'SCHICHTARTEN':'SHIFT TYPES'} · ${types.length}</div><div class="shift-list">${types.map((a,j)=>`<button type="button" class="shift-pick ${i===j?'active':''}" data-action="select-type" data-index="${j}"><i class="shift-pip" style="background:${E(a.color||'#91a7b9')}"></i><span class="shift-text">${E(a.name||this._t('newTypeHere'))}</span><span>${E(a.short||'')}</span></button>`).join('')}</div><button class="action" data-action="add-type">${E(this._t('addType'))}</button></aside><main class="shift-fields">${body}</main></div><footer class="shift-actions"><div>${t?`<button class="action danger" data-action="remove-type" data-index="${i}">${E(this._t('remove'))}</button>`:''}</div><div class="actions"><button class="action" data-action="close">${E(this._t('cancel'))}</button><button class="action primary" data-action="save-settings">${E(this._t('saveSettings'))}</button></div></footer></div></div>`;
    }
    async _click(event){
      const b=event.target.closest('[data-action]');if(!b)return;
      const a=b.dataset.action;
      if(a==='backdrop')return; // Never discard unsaved form by clicking outside.
      if(a==='close'||a==='backdrop'){this._saveNotice='';if(this._modal?.kind==='settings'&&this._settingsReturnDay){const day=this._settingsReturnDay;this._settingsReturnDay=null;this._settingsNewTypeId=null;this._settingsDraft=null;this._settingsBase=null;this._modal={kind:'day',day};this._error='';this._render();return;}if(this._modal?.kind==='settings'&&this._settingsReturnPlanner){this._settingsReturnPlanner=false;this._settingsDraft=null;this._settingsBase=null;this._modal={kind:'repeats'};this._error='';this._saveNotice='';this._render();return;}if(this._modal?.kind==='settings'){this._settingsDraft=null;this._settingsBase=null;this._settingsSelected=0;this._settingsReturnDay=null;}const wasPlanner=this._modal?.kind==='repeats';const back=a==='close'&&this._returnToPlanner&&this._modal?.kind==='day';this._modal=back?{kind:'repeats'}:null;this._dayDraft=null;this._returnToPlanner=back;this._error='';if(wasPlanner&&a==='close'){this._cursor=new Date(this._plannerYear,this._plannerMonth,1);this._mode='month';this._fetch();}else this._render();return;}
      if(a==='diagnostics-open'){
        this._statsYear=new Date().getFullYear();this._diagData=null;this._diagError='';this._modal={kind:'diagnostics'};this._render();await this._loadDiagnostics();return;
      }
      if(a==='diagnostics-refresh'){this._diagData=null;this._render();await this._loadDiagnostics();return;}
      if(a==='diagnostics-copy'){
        const txt=this._diagnosticText();
        try{
          if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(txt);
          else{const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';this.shadowRoot.appendChild(ta);ta.select();if(!document.execCommand('copy'))throw Error('clipboard denied');ta.remove();}
          this._diagError='';
        }catch(err){this._diagError=this._lang()==='de'?'Kopieren nicht möglich; bitte TXT exportieren.':'Copy failed; use TXT export.';}
        this._render();return;
      }
      if(a==='diagnostics-export'){
        const url=URL.createObjectURL(new Blob([this._diagnosticText()],{type:'text/plain;charset=utf-8'}));
        const link=document.createElement('a');link.href=url;link.download=`ShiftDeck-Diagnose-${this._statsYear}.txt`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
      }
      if(a.startsWith('stats-')){await this._statsAction(a,b);return;}
      if(a==='mode'){this._mode=b.dataset.mode;this._cursor=new Date();this._fetch();return;}
      if(a==='prev'||a==='next'){const delta=a==='prev'?-1:1;this._cursor=this._mode==='year'?new Date(this._cursor.getFullYear()+delta,0,1):new Date(this._cursor.getFullYear(),this._cursor.getMonth()+delta,1);this._fetch();return;}
      if(a==='today'){this._cursor=new Date();this._fetch();return;}
      if(a==='open-month'){
        const y=Number(b.dataset.year),m=Number(b.dataset.month);
        if(Number.isInteger(y)&&Number.isInteger(m)&&m>=0&&m<=11){this._cursor=new Date(y,m,1);this._mode='month';this._fetch();}
        return;
      }
      if(a==='edit-select'){this._modal={kind:'picker'};this._error='';this._render();return;}
      if(a==='edit-next'){this._returnToPlanner=false;this._dayDraft=null;this._modal={kind:'day',day:this._nextKey||dkey(new Date())};this._render();return;}
      if(a==='edit-date'){
        const selected=this.shadowRoot.getElementById('edit-date')?.value||'';
        if(!validDate(selected)){this._error=this._t('enterDate');this._render();return;}
        this._returnToPlanner=false;this._dayDraft=null;this._modal={kind:'day',day:selected};this._error='';
        // Fetch the selected day's calendar entries before opening the day editor.
        await this._fetchDay(selected);this._render();return;
      }
      if(a==='plan'){
        this._plannerScrollTop=0;
        this._plannerYear=this._cursor.getFullYear();this._plannerMonth=this._cursor.getMonth();
        this._returnToPlanner=false;this._modal={kind:'repeats'};this._error='';this._render();await this._fetchPlannerMonth();return;
      }
      if(a==='planner-prev'||a==='planner-next'){
        const date=new Date(this._plannerYear,this._plannerMonth+(a==='planner-prev'?-1:1),1);
        if(date.getFullYear()<2020||date.getFullYear()>2100)return;
        this._plannerYear=date.getFullYear();this._plannerMonth=date.getMonth();this._error='';this._render();await this._fetchPlannerMonth();return;
      }
      if(a==='day-pick-type'){
        const select=this.shadowRoot.getElementById('day-type');if(!select)return;
        select.value=b.dataset.type||'';
        // Use the same behavior as the normal select, including profile times.
        select.dispatchEvent(new Event('change',{bubbles:true}));
        this.shadowRoot.querySelectorAll('.day-shortcut').forEach(el=>el.classList.toggle('selected',el.dataset.type===select.value));
        return;
      }
      if(a==='planner-select-type'){
        const t=b.dataset.type||'';
        if(t&&!this._profile.types.some(item=>item.id===t))return;
        this._plannerPaintType=t;this._render();return;
      }
      if(a==='planner-edit-day'){
        const key=b.dataset.day;
        if(this._plannerPaintType){
          const t=this._profile.types.find(item=>item.id===this._plannerPaintType);
          if(!t)return;
          // Series anchors need the detailed editor; otherwise a quick paint
          // could silently change their start day while leaving the old series.
          if((this._profile.repeat_rules||[]).some(r=>r.anchor===key)){
            this._returnToPlanner=true;this._dayDraft=null;this._modal={kind:'day',day:key};this._error='';this._render();return;
          }
          const profile=clone(this._profile),old=profile.overrides[key];
          profile.overrides[key]={type_id:t.id,start:t.start||'',end:t.end||'',time_mode:'profile',
            note:old?.note||'',next_day:!!(t.start&&t.end&&timeMins(t.end)<timeMins(t.start))};
          if(old?.extra)profile.overrides[key].extra=old.extra;
          const covered=(profile.repeat_rules||[]).some(r=>r.anchor<=key &&
            r.anchor.slice(0,4)===key.slice(0,4) && (!r.until||key<=r.until) && r.every_days>0 &&
            (dayUTC(key)-dayUTC(r.anchor))%r.every_days===0);
          if(Number(t.repeat_days||0)>0 && !covered){
            const interval=Number(t.repeat_days||0);
            if(!Number.isInteger(interval)||interval<1||interval>3660){this._error=this._t('repeatInvalid');this._render();return;}
            this._plannerRepeatDays=interval;
            profile.repeat_rules=(profile.repeat_rules||[]).filter(r=>r.anchor!==key);
            profile.repeat_rules.push({id:`rec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`,
              anchor:key,every_days:interval,type_id:t.id,time_mode:'profile',start:'',end:''});
          }
          const prev=profile.settings?.yearly_manual_start,year=Number(key.slice(0,4));
          profile.settings={...profile.settings,yearly_manual_start:Number.isInteger(prev)?Math.min(prev,year):year};
          await this._persist(profile,{modalAfterSuccess:{kind:'repeats'}});return;
        }
        this._returnToPlanner=true;this._dayDraft=null;this._modal={kind:'day',day:key};this._error='';this._render();return;
      }
      if(a==='planner-delete-year'){
        const year=this._plannerYear;
        if(!window.confirm(this._t('plannerRemoveYearConfirm').replace('{year}',year)))return;
        const profile=clone(this._profile);
        for(const key of Object.keys(profile.overrides||{}))if(key.startsWith(year+'-'))delete profile.overrides[key];
        profile.repeat_rules=(profile.repeat_rules||[]).filter(r=>!r.anchor.startsWith(year+'-'));
        if(profile.plans)delete profile.plans[String(year)];
        const existingManual=profile.settings?.yearly_manual_start;
        profile.settings={...profile.settings,yearly_manual_start:Number.isInteger(existingManual)?Math.min(existingManual,year):year};
        if(profile.cycle?.anchor?.startsWith(year+'-'))profile.cycle={mode:'calendar',anchor:'',steps:[]};
        await this._persist(profile,{modalAfterSuccess:{kind:'repeats'}});return;
      }
      if(a==='repeat-edit'){
        const rule=(this._profile.repeat_rules||[]).find(x=>x.id===b.dataset.ruleId);
        if(!rule)return;
        this._returnToPlanner=true;this._plannerYear=Number(rule.anchor.slice(0,4));this._plannerMonth=Number(rule.anchor.slice(5,7))-1;this._dayDraft=null;this._modal={kind:'day',day:rule.anchor};this._error='';
        await this._fetchDay(rule.anchor);this._render();return;
      }
      if(a==='repeat-remove'){
        const rule=(this._profile.repeat_rules||[]).find(x=>x.id===b.dataset.ruleId);
        if(!rule||!window.confirm(this._t('plannerRepeatRemoveConfirm')))return;
        const profile=clone(this._profile);profile.repeat_rules=profile.repeat_rules.filter(x=>x.id!==rule.id);
        await this._persist(profile,{modalAfterSuccess:{kind:'repeats'}});return;
      }
      if(a==='refresh'){this._cache.clear();this._fetch(true);return;}
      if(a==='day'){this._returnToPlanner=false;this._dayDraft=null;this._modal={kind:'day',day:b.dataset.day};this._render();return;}
      if(a==='open-types-from-day'){
        if(this._profile.types.length>=100){this._showDayError(this._t('tooManyTypes'));return;}
        this._dayDraft=this._readDayDraft();this._settingsReturnDay=this._modal.day;
        this._settingsDraft=null;this._settingsBase=null;this._settingsSelected=0;this._settingsReturnPlanner=false;
        this._settingsInit();
        const used=new Set(this._settingsDraft.types.map(t=>t.id));let id='x'+Date.now().toString(36);
        while(used.has(id))id+='x';
        this._settingsDraft.types.push({id,name:'',short:'',color:'#f080bc',match:'',start:'',end:'',repeat_days:0});
        this._settingsSelected=this._settingsDraft.types.length-1;this._settingsNewTypeId=id;
        this._modal={kind:'settings'};this._render();return;
      }
      if(a==='planner-open-types'){this._saveNotice='';this._settingsReturnPlanner=true;this._settingsReturnDay=null;this._settingsDraft=null;this._settingsBase=null;this._settingsSelected=0;this._modal={kind:'settings'};this._render();return;}
      if(a==='settings'){this._saveNotice='';this._settingsReturnPlanner=false;this._settingsReturnDay=null;this._settingsDraft=null;this._settingsBase=null;this._settingsSelected=0;this._modal={kind:'settings'};this._render();return;}
      if(a==='reset-profile-time'){
        const id=this.shadowRoot.getElementById('day-type')?.value;
        const type=this._profile.types.find(t=>t.id===id);
        if(type){
          this.shadowRoot.getElementById('day-start').value=type.start||'';
          this.shadowRoot.getElementById('day-end').value=type.end||'';
          this.shadowRoot.getElementById('day-next').checked=!!(type.start&&type.end&&timeMins(type.end)<timeMins(type.start));
          this.shadowRoot.getElementById('day-time-mode').value='profile';
          this.shadowRoot.getElementById('day-time-hint').textContent=this._t('timeInherited');
        }
        return;
      }
      if(a==='toggle-inline-type'){
        const form=this.shadowRoot.getElementById('inline-newtype');
        if(form){form.hidden=!form.hidden;this.shadowRoot.querySelector('[data-action="toggle-inline-type"][aria-expanded]')?.setAttribute('aria-expanded',String(!form.hidden));}
        return;
      }
      if(a==='create-type-inline'){
        const get=id=>this.shadowRoot.getElementById(id);
        const name=(get('new-type-name')?.value||'').trim(),short=(get('new-type-short')?.value||'').trim(),color=get('new-type-color')?.value||'#f080bc';
        const start=get('new-type-start')?.value||'',end=get('new-type-end')?.value||'',match=get('new-type-match')?.value||'';
        if(!name){this._showDayError(this._t('invalidNewName'));return;}
        if(this._profile.types.length>=100){this._showDayError(this._t('tooManyTypes'));return;}
        if((start&&!end)||(!start&&end)){this._showDayError(this._t('bothTimes'));return;}
        const existing=new Set(this._profile.types.map(x=>x.id));let id='x'+Date.now().toString(36),i=0;
        while(existing.has(id))id='x'+Date.now().toString(36)+(++i).toString(36);
        const t={id,name,short:short||autoShort(name),color,match:match.trim()||name,start,end};
        const saved=clone(this._profile);saved.types.push(t);
        const bookingAccount=get('new-type-account')?.value||'';
        const bookingHours=get('new-type-book')?.value?.trim()||'0';
        if(bookingAccount){
          if(!this._statsValidNumber(bookingHours)){this._showDayError('Ungültige Dezimalstunden');return;}
          if(Number(this._statsNormalize(bookingHours))!==0){
            saved.finance=saved.finance||fresh().finance;
            saved.finance.rules.push({id:'direct_'+id,type_id:id,account_id:bookingAccount,amount:this._statsNormalize(bookingHours),label:name});
          }
        }
        const draft=this._readDayDraft();draft.type_id=id;draft.start=start;draft.end=end;draft.next_day=!!(start&&end&&timeMins(end)<timeMins(start));draft.time_mode='profile';draft.newTypeCreated=true;
        await this._persist(saved,{modalAfterSuccess:{kind:'day',day:this._modal.day},dayDraftAfterSuccess:draft});
        return;
      }
      if(['save-series-future','save-series-all','delete-series'].includes(a)){
        const day=this._modal?.day,existing=day&&this._seriesFor(day);
        if(!existing){this._showDayError('Keine Wiederholung für diesen Tag gefunden.');return;}
        if(a==='delete-series'){
          if(!window.confirm(this._lang()==='de'?'Diese Wiederholungsserie vollständig löschen? Einzelne Tageskorrekturen bleiben erhalten.':'Delete this repeating series? Individual exceptions remain.'))return;
          const profile=clone(this._profile);
          profile.repeat_rules=profile.repeat_rules.filter(r=>r.id!==existing.id);
          await this._persist(profile,{modalAfterSuccess:{kind:'day',day:this._modal.day}});return;
        }
        const draft=this._readDayDraft();const days=Number(this.shadowRoot.getElementById('series-days')?.value||existing.every_days);
        if(!Number.isInteger(days)||days<1||days>3660){this._showDayError(this._t('repeatInvalid'));return;}
        this._dayDraft=draft;if(!this._validateDayDraft(draft))return;
        const profile=clone(this._profile),rule=profile.repeat_rules.find(r=>r.id===existing.id);
        if(a==='save-series-future'&&day!==rule.anchor){
          const previous=dkey(addDays(fromKey(day),-1));rule.until=previous;
          profile.repeat_rules.push({id:'rec_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),
            anchor:day,every_days:days,type_id:draft.type_id,time_mode:draft.time_mode,
            start:draft.time_mode==='custom'?draft.start:'',end:draft.time_mode==='custom'?draft.end:''});
        }else{
          const oldId=rule.type_id;
          rule.type_id=draft.type_id;rule.every_days=days;rule.time_mode=draft.time_mode;
          rule.start=draft.time_mode==='custom'?draft.start:'';rule.end=draft.time_mode==='custom'?draft.end:'';
          const anchorOverride=profile.overrides[rule.anchor];
          if(anchorOverride&&!anchorOverride.skip&&anchorOverride.type_id===oldId){
            anchorOverride.type_id=draft.type_id;
            anchorOverride.time_mode=draft.time_mode;
            anchorOverride.start=draft.start;anchorOverride.end=draft.end;
          }
        }
        // A stale one-day override on the edited occurrence should not mask the chosen series change.
        profile.overrides[day]=this._dayOverride(draft);
        await this._persist(profile,{modalAfterSuccess:this._afterDaySave()});return;
      }
      if(a==='save-day'){
        if(this.shadowRoot.getElementById('day-repeat-change')?.checked&&this._seriesFor(this._modal.day)){await this._click({target:{closest:()=>({dataset:{action:'save-series-future'}})}});return;}
        await this._saveDayDraft(this._readDayDraft());return;
      }
      if(a==='remove-day'){
        if(!window.confirm(this._t('plannerRemoveDayConfirm')))return;
        const key=this._modal.day,profile=clone(this._profile);
        // A tombstone is needed when the date would otherwise be generated by a rule or legacy cycle.
        const rule=(profile.repeat_rules||[]).some(r=>r.anchor<=key&&r.anchor.slice(0,4)===key.slice(0,4)&&(dayUTC(key)-dayUTC(r.anchor))%r.every_days===0);
        const cycle=!!this._cycleType(key);
        if(rule||cycle)profile.overrides[key]={type_id:'',start:'',end:'',time_mode:'profile',next_day:false,note:'',skip:true};
        else delete profile.overrides[key];
        await this._persist(profile,{modalAfterSuccess:{kind:'day',day:this._modal.day}});return;
      }
      if(a==='remove-repeat-from-day'){
        const key=this._modal.day,profile=clone(this._profile);
        profile.repeat_rules=(profile.repeat_rules||[]).filter(r=>r.anchor!==key);
        await this._persist(profile,{modalAfterSuccess:{kind:'day',day:this._modal.day}});return;
      }
      if(a==='select-type'){
        this._settingsStash();this._settingsSelected=Number(b.dataset.index);this._render();return;
      }
      if(a==='add-type'){
        this._settingsInit();this._settingsStash();
        if(this._settingsDraft.types.length>=100){this._error=this._t('tooManyTypes');this._render();return;}
        const used=new Set(this._settingsDraft.types.map(t=>t.id));let id='x'+Date.now().toString(36);
        while(used.has(id))id+='x';
        this._settingsDraft.types.push({id,name:'',short:'',color:'#f080bc',match:'',start:'',end:'',repeat_days:0});
        this._settingsSelected=this._settingsDraft.types.length-1;this._render();return;
      }
      if(a==='remove-type'){
        this._settingsInit();this._settingsStash();
        const p=this._settingsDraft,idx=Number(b.dataset.index),selected=p.types[idx];if(!selected)return;
        const inUse=(p.finance?.rules||[]).some(r=>r.type_id===selected.id&&!r.id.startsWith('direct_'))||
          Object.values(p.finance?.confirmations||{}).some(c=>c.type_id===selected.id)||
          Object.values(p.overrides||{}).some(o=>o.type_id===selected.id)||
          (p.cycle?.steps||[]).includes(selected.id)||
          Object.values(p.plans||{}).some(pl=>(pl.steps||[]).includes(selected.id))||
          (p.repeat_rules||[]).some(r=>r.type_id===selected.id);
        if(inUse){this._error=this._t('typeInUse');this._render();return;}
        if(!window.confirm(`${this._t('removeTypeConfirm')} ${selected.name}`))return;
        p.types.splice(idx,1);p.finance.rules=(p.finance.rules||[]).filter(r=>r.type_id!==selected.id);
        this._settingsSelected=Math.max(0,Math.min(idx,p.types.length-1));this._render();return;
      }
      if(a==='save-settings'){
        const profile=this._readSettings();if(!profile)return;
        const oldHoliday=this._profile.settings?.holiday_calendar||'';
        const oldSource=this._calendar();
        const ret=this._settingsReturnDay;
        const success=await this._saveSettingsSafely(profile,ret?{kind:'day',day:ret}:this._settingsReturnPlanner?{kind:'repeats'}:null);
        if(success){
          if(oldHoliday!==(profile.settings?.holiday_calendar||''))this._holidayCache.clear();
          if(oldHoliday!==(profile.settings?.holiday_calendar||'')||oldSource!==this._calendar()){this._cache.clear();this._sourceStamp='';this._fetch(true);}
        }
        return;
      }
    }
    _readSettings(){
      this._settingsInit();this._settingsStash();
      const profile=clone(this._settingsDraft);
      for(const t of profile.types){
        t.name=String(t.name||'').trim();t.short=String(t.short||'').trim();
        if(!t.name||!/^#[0-9a-f]{6}$/i.test(t.color||'')){this._showDayError(this._t('invalidType'));return null;}
        if(!t.short || t.short.toUpperCase()==='NEU')t.short=autoShort(t.name);
        if(!!t.start!==!!t.end){this._showDayError(this._t('bothTimes'));return null;}
        if(!Number.isInteger(t.repeat_days||0)||t.repeat_days<0||t.repeat_days>3660){this._showDayError(this._t('repeatInvalid'));return null;}
      }
      const direct=[];const accounts=(profile.finance?.accounts||[]).filter(a=>a.unit==='h'&&!a.annual_enabled);const annualAccounts=(profile.finance?.accounts||[]).filter(a=>a.annual_enabled);
      for(const t of profile.types){
        const mode=t._posting_mode??'inherit';
        if(t._annual_account){const account=annualAccounts.find(a=>a.id===t._annual_account);const value=parseDecimalHours(String(t._annual_amount??'1'));if(!account||value===null||value<=0){this._showDayError('Bitte einen gültigen Jahresanspruch und positiven Verbrauch wählen.');return null;}direct.push({id:'annual_'+t.id,type_id:t.id,account_id:account.id,amount:String(-value),label:t.name+' – '+account.name});}
        if(mode==='inherit')continue;
        if(mode!=='none'){
          const raw=String(t._posting_amount??'0').trim();const value=parseDecimalHours(raw);
          if(value===null||value<0){this._showDayError('Bitte gültige positive Stunden eingeben (z. B. 0,25 oder 8).');return null;}
          const aid=t._posting_account||accounts[0]?.id;
          if(!accounts.some(a=>a.id===aid)){this._showDayError('Bitte zuerst ein Arbeitszeitkonto in der Statistik anlegen.');return null;}
          if(value)direct.push({id:'direct_'+t.id,type_id:t.id,account_id:aid,amount:String(mode==='debit'?-value:value),paid_direct:mode==='paid',label:t.name});
        }
      }
      const old=(profile.finance?.rules||[]);
      const touched=new Set(profile.types.filter(t=>t._posting_mode!=null||t._annual_account!=null).map(t=>t.id));
      profile.finance.rules=[...old.filter(r=>!touched.has(r.type_id)),...direct];
      for(const t of profile.types)for(const k of ['_posting_mode','_posting_amount','_posting_account','_annual_account','_annual_amount'])delete t[k];
      profile.settings={...(profile.settings||{}),calendar_entity:profile.settings?.calendar_entity??(this._config.calendar||'')};
      if(profile.settings.calendar_enabled&&!profile.settings.calendar_entity){this._showDayError('Bitte einen externen Schichtkalender auswählen oder die externe Kalendernutzung ausschalten.');return null;}
      return profile;
    }
  }

  // Lightweight companion card. Uses exactly the same stored profile,
  // schedule resolver, and backend finance calculation as the full cockpit.
  class ShiftDeckCompactCard extends ShiftDeckCard {
    constructor(){
      super();this._config={...this._config,demo:false,view:'week'};
      this._compactStats=null;this._compactLoading=false;this._compactLast=0;
    }
    static getStubConfig(){return {profile:'default',demo:false};}
    static getConfigElement(){return document.createElement('shiftdeck-compact-card-editor');}
    getCardSize(){return 4;}
    setConfig(config){super.setConfig({...config,demo:false,view:'week'});}
    connectedCallback(){
      super.connectedCallback();this._compactInterval=setInterval(()=>this._loadCompactStats(true),120000);
      if(!this._profileChangeListener){
        this._profileChangeListener=event=>{if(event.detail?.profile===(this._config.profile||'default'))this._loadCompactStats(true);};
        window.addEventListener('shiftdeck-profile-changed',this._profileChangeListener);
      }
    }
    disconnectedCallback(){super.disconnectedCallback();clearInterval(this._compactInterval);if(this._profileChangeListener)window.removeEventListener('shiftdeck-profile-changed',this._profileChangeListener);this._profileChangeListener=null;}
    async _loadProfile(){
      await super._loadProfile();
      if(this._profileReady&&this._backend)await this._loadCompactStats(true);
    }
    async _loadCompactStats(force=false){
      if(!this._hass||!this._profileReady||!this._backend)return;
      if(this._compactLoading){if(force)this._compactPending=true;return;}
      if(!force&&Date.now()-this._compactLast<30000)return;
      this._compactLoading=true;
      try{
        this._compactStats=await this._hass.callWS({type:'shiftdeck/get_statistics',profile:this._config.profile||'default',year:new Date().getFullYear()});
        this._compactLast=Date.now();this._error='';
        // Refresh profile as well: the background auto-booker may have posted
        // a shift without a card-side edit.
        const latest=await this._hass.callWS({type:'shiftdeck/get_profile',profile:this._config.profile||'default'});
        if(latest)this._profile={...this._profile,...latest};
      }catch(err){this._error=String(err?.message||err);}
      finally{this._compactLoading=false;this._render();if(this._compactPending){this._compactPending=false;this._loadCompactStats(true);}}
    }
    _render(){
      if(!this._root)return;
      const index=this._index(),de=this._lang()==='de',today=new Date();
      const stats=this._compactStats||{},accounts=stats.accounts||[];
      const proj=stats.year_end_projection||{},future=proj.future_bookings||[];
      // An absent selection means 'show all', including newly created annual
      // entitlements. An explicit empty array means deliberately show none.
      const selectedQuotas=Array.isArray(this._config.quota_ids)?new Set(this._config.quota_ids.map(String)):null;
      const annual=accounts.filter(a=>a.annual_enabled&&(!selectedQuotas||selectedQuotas.has(String(a.id))));
      const work=accounts.find(a=>!a.annual_enabled&&a.unit==='h');
      const fmt=x=>this._statsMoney(x);
      const rows=[0,1,2].map(n=>{
        const d=addDays(today,n),entry=this._entry(d,index),label=n===0?(de?'Heute':'Today'):this._pretty(d,{weekday:'short',day:'2-digit',month:'2-digit'});
        return `<div class="sdmini-row" style="--shift:${E(entry.color)}"><span class="sdmini-date">${E(label)}</span><i class="sdmini-dot"></i><strong>${E(entry.name||'–')}</strong><span class="sdmini-time">${entry.start&&entry.end?E(entry.start+'–'+entry.end)+(entry.nextDay?' ↗':''):'–'}</span></div>`;
      }).join('');
      const quotas=annual.map(a=>{
        const scheduled=future.filter(b=>b.account_id===a.id&&Number(b.amount)<0).reduce((v,b)=>v-Number(b.amount),0);
        const available=Number(a.balance||0)-scheduled;
        const unit=a.unit==='h'?'h':a.unit==='d'?(de?'Tage':'days'):(de?'Schichten':'shifts');
        return `<div class="sdmini-quota"><span>${E(a.name)}</span><strong>${E(fmt(available))} <small>${E(unit)}</small></strong></div>`;
      }).join('');
      this._root.innerHTML=`<style>
        .sdmini{background:var(--ha-card-background,var(--card-background-color,#142132));color:var(--primary-text-color,#f0f7fc);border-radius:16px;padding:15px 16px;font:inherit;box-shadow:0 5px 22px #0002}
        .sdmini *{box-sizing:border-box}.sdmini-head,.sdmini-quota,.sdmini-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
        .sdmini-head{padding-bottom:12px}.sdmini-title{font-weight:850;letter-spacing:.08em;font-size:13px}.sdmini-sub{font-size:11px;color:var(--secondary-text-color,#a3b3c3)}
        .sdmini-row{padding:9px 0;border-top:1px solid var(--divider-color,#ffffff1c);font-size:12px;justify-content:flex-start}
        .sdmini-date{width:76px;flex-shrink:0;color:var(--secondary-text-color,#a3b3c3)}.sdmini-row strong{font-size:13px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .sdmini-dot{width:5px;height:25px;background:var(--shift);border-radius:4px;flex-shrink:0}.sdmini-time{font-variant-numeric:tabular-nums;font-size:11px;white-space:nowrap}
        .sdmini-summary{margin-top:12px;padding-top:12px;border-top:1px solid var(--divider-color,#ffffff1c)}.sdmini-minihead{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:var(--secondary-text-color,#a3b3c3);margin-bottom:7px}
        .sdmini-quota{font-size:12px;padding:5px 0}.sdmini-quota strong{font-size:14px;white-space:nowrap}.sdmini-quota small{font-size:10px;font-weight:400;color:var(--secondary-text-color,#a3b3c3)}
        .sdmini-azk{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:10px;border-radius:9px;background:var(--secondary-background-color,#ffffff10);margin-top:9px;font-size:12px}.sdmini-azk strong{font-size:18px}
        .sdmini-alert{color:var(--error-color,#ff8686);font-size:11px;margin-top:8px}
      </style><div class="sdmini"><div class="sdmini-head"><div class="sdmini-title">SHIFTDECK <span class="sdmini-sub">· ${de?'KOMPAKT':'COMPACT'}</span></div><span class="sdmini-sub">${E(this._pretty(today,{month:'long',year:'numeric'}))}</span></div>
      ${rows}<div class="sdmini-summary"><div class="sdmini-minihead">${de?'Restkontingente · bis Jahresende geplant':'Remaining allowances · includes planned leave'}</div>${quotas||`<span class="sdmini-sub">${de?(selectedQuotas?'Keine Restkontingente ausgewählt':'Keine Jahresansprüche angelegt'):(selectedQuotas?'No allowances selected':'No annual allowances configured')}</span>`}
      ${work?`<div class="sdmini-azk"><span>${E(work.name)}</span><strong>${E(fmt(work.balance))} h</strong></div>${proj.accounts?.find(p=>p.id===work.id)?`<div class="sdmini-quota"><span>${de?'Prognose Jahresende':'Projected year-end'}</span><strong>${E(fmt(proj.accounts.find(p=>p.id===work.id).year_end))} h</strong></div>`:''}`:''}</div>
      ${this._error?`<div class="sdmini-alert">${E(this._error)}</div>`:''}</div>`;
    }
  }

  class ShiftDeckCardEditor extends HTMLElement {
    constructor(){super();this.attachShadow({mode:'open'});this._config={type:'custom:shiftdeck-card',profile:'default',view:'week',demo:true,time_display:'clean'};}
    setConfig(config){
      const next={...this._config,...config};
      const changed=Object.keys(next).some(k=>next[k]!==this._config[k]);
      this._config=next;
      if(changed||!this._editorRendered)this._render();
    }
    set hass(hass){
      const previous=String(this._hass?.locale?.language||this._hass?.language||'');
      this._hass=hass;
      const current=String(hass?.locale?.language||hass?.language||'');
      // Home Assistant refreshes hass frequently. Never destroy an open native
      // dropdown just because a sensor changed.
      if(!this._editorRendered||previous!==current)this._render();
    }
    _t(key){const lang=String(this._hass?.locale?.language||this._hass?.language||'de').toLowerCase();return (lang.startsWith('de')?UI.de:UI.en)[key]||UI.de[key]||key;}
    _render(){if(!this.shadowRoot)return;const c=this._config,calendars=Object.keys(this._hass?.states||{}).filter(x=>x.startsWith('calendar.')).sort(),t=k=>E(this._t(k));
      this.shadowRoot.innerHTML=`<style>:host{display:block;padding:10px;color:var(--primary-text-color)}.row{display:flex;flex-direction:column;gap:5px;margin-bottom:15px}label{font-size:13px;font-weight:600}select,input{width:100%;padding:9px;border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);border:1px solid var(--divider-color);font:inherit}.check{display:flex;align-items:center;gap:10px;font-size:13px}.check input{width:auto}.hint{font-size:12px;color:var(--secondary-text-color);line-height:1.5}</style><p class="hint">${this._hass?.language?.startsWith('en')?'External calendar source: ShiftDeck → ⚙ → Global calendar settings.':'Kalenderquelle zentral in ShiftDeck → ⚙ → Globale Kalendereinstellungen festlegen.'}</p><div class="row"><label>${t('profileId')}</label><input id="profile" maxlength="40" value="${E(c.profile||'default')}"><span class="hint">${t('profileHint')}</span></div><div class="row"><label>${t('startView')}</label><select id="view">${[['week','week'],['month','month'],['year','year']].map(([k,v])=>`<option value="${k}" ${c.view===k?'selected':''}>${t(v)}</option>`).join('')}</select></div><label class="check"><input id="demo" type="checkbox" ${c.demo!==false?'checked':''}> ${t('demoOption')}</label><div class="row"><label>${t('showTimeBars')}</label><select id="time-display">${[['clean','timeClean'],['off','timeOff'],['timeline','timeTimeline']].map(([key,txt])=>`<option value="${key}" ${(c.time_display||'clean')===key?'selected':''}>${t(txt)}</option>`).join('')}</select></div><p class="hint">${t('editorHint')}</p>`;
      this._editorRendered=true;
      for(const id of ['profile','view','demo','time-display'])this.shadowRoot.getElementById(id)?.addEventListener('change',()=>{const next={...this._config,profile:this.shadowRoot.getElementById('profile').value.trim()||'default',view:this.shadowRoot.getElementById('view').value,demo:this.shadowRoot.getElementById('demo').checked,time_display:this.shadowRoot.getElementById('time-display').value};this._config=next;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));});
    }
  }
  // Companion-card editor: only the annual allowances are configurable.
  // The compact card deliberately fixes the next-three-days view, work time
  // balance, and year-end forecast. The generic full-card editor would expose
  // controls that have no effect on this card.
  class ShiftDeckCompactCardEditor extends HTMLElement {
    constructor(){
      super();
      this.attachShadow({mode:'open'});
      this._config={type:'custom:shiftdeck-compact-card',profile:'default'};
      this._accounts=[];this._loadedProfile='';this._loading=false;
      this._editorRendered=false;this._error='';this._hass=null;
    }
    setConfig(config){
      const previousProfile=this._config.profile||'default';
      this._config={...this._config,...config};
      const newProfile=this._config.profile||'default';
      if(previousProfile!==newProfile){this._loadedProfile='';this._accounts=[];this._error='';}
      this._render();
      if(this._hass&&this._loadedProfile!==newProfile)this._loadAccounts();
    }
    set hass(hass){
      this._hass=hass;
      if(!this._editorRendered)this._render();
      // Frequent HA state updates must never rebuild the live checkboxes.
      if(this._loadedProfile!==(this._config.profile||'default'))this._loadAccounts();
    }
    _de(){return String(this._hass?.locale?.language||this._hass?.language||'de').toLowerCase().startsWith('de');}
    async _loadAccounts(){
      if(!this._hass?.callWS||this._loading)return;
      const profile=this._config.profile||'default';
      this._loading=true;this._error='';
      try{
        const stats=await this._hass.callWS({type:'shiftdeck/get_statistics',profile,year:new Date().getFullYear()});
        if(profile!==(this._config.profile||'default'))return;
        this._accounts=(stats?.accounts||[]).filter(a=>a.annual_enabled).map(a=>({id:String(a.id),name:String(a.name||a.id)}));
        this._loadedProfile=profile;
      }catch(err){
        if(profile!==(this._config.profile||'default'))return;
        this._error=String(err?.message||err);this._loadedProfile=profile;
      }finally{
        this._loading=false;
        this._render();
        if(this._loadedProfile!==(this._config.profile||'default'))this._loadAccounts();
      }
    }
    _render(){
      if(!this.shadowRoot)return;
      const de=this._de();
      const selected=Array.isArray(this._config.quota_ids)?new Set(this._config.quota_ids.map(String)):null;
      const loading=this._loadedProfile!==(this._config.profile||'default')&&!this._error;
      const items=this._accounts.map(a=>`<label class="option"><input type="checkbox" data-quota-id="${E(a.id)}" ${(!selected||selected.has(a.id))?'checked':''}><span>${E(a.name)}</span></label>`).join('');
      this.shadowRoot.innerHTML=`<style>
        :host{display:block;padding:10px;color:var(--primary-text-color)}
        .intro{font-size:13px;line-height:1.5;color:var(--secondary-text-color);margin:0 0 17px}
        .title{font-size:14px;font-weight:750;margin:0 0 11px}
        .option{display:flex;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--divider-color,#ffffff25);border-radius:10px;margin:7px 0;cursor:pointer;font-size:13px}
        .option input{width:17px;height:17px;flex:none;accent-color:var(--primary-color,#27b6a6)}
        .hint{font-size:12px;color:var(--secondary-text-color);line-height:1.5;margin-top:12px}
        .error{font-size:12px;color:var(--error-color,#eb5a53)}
      </style>
      <p class="intro">${de?'Die nächsten drei Tage, das Arbeitszeitkonto und die Jahresprognose werden immer angezeigt.':'The next three days, work time balance and year-end forecast are always shown.'}</p>
      <div class="title">${de?'Restkontingente anzeigen':'Show remaining annual allowances'}</div>
      ${loading?`<p class="hint">${de?'Lade Jahresansprüche …':'Loading allowances …'}</p>`:this._error?`<p class="error">${E(this._error)}</p>`:items||`<p class="hint">${de?'Für dieses Jahr sind noch keine Jahresansprüche angelegt.':'No annual allowances set up for this year.'}</p>`}
      <p class="hint">${de?'Wähle die Kontingente, die auf der Kompaktkarte erscheinen sollen. Neue Kontingente werden ohne individuelle Auswahl automatisch angezeigt.':'Choose which allowances to display. New allowances appear automatically until you make a custom selection.'}</p>`;
      this._editorRendered=true;
      for(const field of this.shadowRoot.querySelectorAll('[data-quota-id]'))field.addEventListener('change',()=>{
        const ids=Array.from(this.shadowRoot.querySelectorAll('[data-quota-id]')).filter(el=>el.checked).map(el=>el.getAttribute('data-quota-id'));
        const next={...this._config,quota_ids:ids};
        this._config=next;
        this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));
      });
    }
  }
  // Read-only dashboard display. Separate from the full planning cockpit and
  // the existing three-day compact card. All data come from the SAME profile.
  class ShiftDeckDisplayCard extends ShiftDeckCompactCard {
    constructor(){
      super();
      this._config={...this._config,layout:'auto',days:5,show_times:true,
        show_allowances:true,show_forecast:true,demo:false,view:'week'};
    }
    static getStubConfig(){return {type:'custom:shiftdeck-display-card',profile:'default',layout:'auto',days:5};}
    static getConfigElement(){return document.createElement('shiftdeck-display-card-editor');}
    getCardSize(){return this._config.layout==='vertical'?Math.min(10,4+Number(this._config.days||5)):6;}
    setConfig(config){
      const oldProfile=this._config.profile||'default';
      const next={...this._config,...config,demo:false,view:'week'};
      next.layout=['auto','horizontal','vertical'].includes(next.layout)?next.layout:'auto';
      next.days=[3,5,7].includes(Number(next.days))?Number(next.days):5;
      if(oldProfile!==(next.profile||'default')){this._compactStats=null;this._compactLast=0;}
      super.setConfig(next);
    }
    _render(){
      if(!this._root)return;
      const de=this._lang()==='de',now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
      const index=this._index(),days=Number(this._config.days)||5,layout=this._config.layout||'auto';
      const showTimes=this._config.show_times!==false;
      const showAllowances=this._config.show_allowances!==false;
      const showForecast=this._config.show_forecast!==false;
      const stats=this._compactStats||{},accounts=stats.accounts||[],proj=stats.year_end_projection||{};
      const future=proj.future_bookings||[],fmt=x=>this._statsMoney(x);
      const work=accounts.find(a=>!a.annual_enabled&&a.unit==='h');
      const annual=accounts.filter(a=>a.annual_enabled);
      const selected=Array.isArray(this._config.quota_ids)?new Set(this._config.quota_ids.map(String)):null;
      const quotaRows=showAllowances?annual.filter(a=>!selected||selected.has(String(a.id))).map(a=>{
        const reserved=future.filter(b=>String(b.account_id)===String(a.id)&&Number(b.amount)<0).reduce((sum,b)=>sum-Number(b.amount),0);
        const value=Number(a.balance||0)-reserved;
        const unit=a.unit==='h'?'h':a.unit==='d'?(de?'Tage':'days'):(de?'Schichten':'shifts');
        return `<div class="sdd-quota"><span>${E(a.name)}</span><strong>${E(fmt(value))} <small>${E(unit)}</small></strong></div>`;
      }).join(''):'';
      const candidates=[];
      for(let i=-1;i<=45;i++){
        const d=addDays(today,i),entry=this._entry(d,index);
        if(!entry?.type||!entry.start||!entry.end)continue;
        const st=timeMins(entry.start),en=timeMins(entry.end);
        if(st===null||en===null)continue;
        const begin=new Date(d);begin.setHours(Math.floor(st/60),st%60,0,0);
        const finish=new Date(d);finish.setHours(Math.floor(en/60),en%60,0,0);
        if(entry.nextDay||en<=st)finish.setDate(finish.getDate()+1);
        if(finish>now)candidates.push({entry,begin,finish,date:d});
      }
      candidates.sort((a,b)=>a.begin-b.begin);
      const active=candidates.find(c=>c.begin<=now&&c.finish>now);
      const selectedShift=active||candidates.find(c=>c.begin>now);
      const shiftText=selectedShift?.entry?.name||(de?'Keine anstehende Schicht':'No upcoming shift');
      const shiftMeta=selectedShift?`${this._pretty(selectedShift.date,{weekday:'short',day:'2-digit',month:'2-digit'})} · ${selectedShift.entry.start}–${selectedShift.entry.end}${selectedShift.entry.nextDay?' ↗':''}`:'';
      const dayCards=Array.from({length:days},(_,i)=>{
        const date=addDays(today,i),en=this._entry(date,index),label=i===0?(de?'HEUTE':'TODAY'):this._weekday(date,'short');
        const name=en.type?en.name:(de?'Nicht geplant':'Not planned');
        const time=showTimes&&en.start&&en.end?`${E(en.start)}–${E(en.end)}${en.nextDay?' ↗':''}`:'';
        return `<div class="sdd-day ${i===0?'sdd-today':''}" style="--shift:${E(en.color||'#62758a')}">
          <div class="sdd-date"><span>${E(label)}</span><b>${E(this._pretty(date,{day:'2-digit',month:'2-digit'}))}</b></div>
          <div class="sdd-day-main"><div class="sdd-shift-name">${E(name)}</div>${time?`<div class="sdd-time">${time}</div>`:''}</div>
          ${en.recurring?'<span class="sdd-repeat" title="'+(de?'Wiederholung':'Recurring')+'">↻</span>':''}
        </div>`;
      }).join('');
      const projected=proj.accounts?.find(a=>String(a.id)===String(work?.id));
      const loading=!this._profileReady||(this._backend&&!this._compactStats);
      // A compact TWO-COLUMN status panel: hours and allowances side by side,
      // instead of the allowances increasing the height of the seven-day row.
      // Narrow cards keep their legibility through the responsive body layout.
      const showQuotas=showAllowances&&Boolean(quotaRows);
      const showAccount=Boolean(work);
      const statusPanel=(showAccount||showQuotas||loading)?`<section class="sdd-panel sdd-status-panel">
        <div class="sdd-status-grid ${showAccount&&showQuotas?'both':''}">
          ${showAccount?`<div class="sdd-status-account"><div class="sdd-section">${de?'ARBEITSZEITKONTO':'WORK TIME BALANCE'}</div>
            <div class="sdd-work"><span>${E(work.name)}</span><strong>${E(fmt(work.balance))}<small> h</small></strong></div>
            ${showForecast&&projected?`<div class="sdd-forecast"><span>${de?'Prognose 31.12.':'Year-end forecast'}</span><strong>${E(fmt(projected.year_end))} h</strong></div>`:''}
          </div>`:loading?`<span class="sdd-empty">${de?'Kontostand wird geladen …':'Loading balance …'}</span>`:''}
          ${showQuotas?`<div class="sdd-allowance-group ${showAccount?'with-account':''}"><div class="sdd-section">${de?'RESTKONTINGENTE':'REMAINING ALLOWANCES'}</div>${quotaRows}</div>`:''}
        </div>
      </section>`:'';
      const statusLabel=active?(de?'JETZT IM DIENST':'ON DUTY'):(de?'NÄCHSTE SCHICHT':'NEXT SHIFT');
      this._root.innerHTML=`<style>
        :host{display:block;container:sddcard / inline-size}
        .sdd{--sd-line:var(--divider-color,#ffffff1d);--sd-muted:var(--secondary-text-color,#9fb0c2);--sd-accent:#55e0d6;display:block;color:var(--primary-text-color,#f2f7fb);background:var(--ha-card-background,var(--card-background-color,#172438));border:1px solid var(--sd-line);border-radius:18px;padding:14px 17px;box-sizing:border-box;font:inherit;overflow:hidden}
        .sdd *{box-sizing:border-box}
        /* Branding, next/current shift and month share ONE compact heading row. */
        .sdd-head{display:flex;align-items:center;gap:16px;min-width:0;padding-bottom:12px;margin-bottom:10px;border-bottom:1px solid var(--sd-line)}
        .sdd-brand{display:flex;align-items:baseline;gap:10px;white-space:nowrap;flex:none}
        .sdd-logo{font-weight:900;letter-spacing:.12em;font-size:15px}.sdd-logo em{font-style:normal;color:var(--sd-accent)}
        .sdd-kicker{color:var(--sd-muted);font-size:10px;font-weight:650;letter-spacing:.10em;text-transform:uppercase}
        .sdd-head-shift{display:flex;align-items:center;min-width:0;flex:1;gap:9px;padding-left:14px;border-left:1px solid var(--sd-line)}
        .sdd-feature-bar{width:3px;min-height:31px;flex:none;align-self:stretch;border-radius:4px;background:var(--sdd-feature,#55e0d6)}
        .sdd-feature-content{display:flex;align-items:baseline;flex-wrap:wrap;min-width:0;gap:4px 10px}
        .sdd-feature-label{font-size:10px;letter-spacing:.1em;font-weight:800;color:var(--sd-muted);text-transform:uppercase;white-space:nowrap}
        .sdd-feature-title{font-size:17px;font-weight:850;line-height:1.25;overflow-wrap:anywhere}
        .sdd-feature-meta{color:var(--sd-muted);font-size:11px;font-variant-numeric:tabular-nums;white-space:nowrap}
        .sdd-date-head{font-size:12px;color:var(--sd-muted);white-space:nowrap;flex:none;margin-left:auto}
        .sdd-body{display:grid;gap:12px;min-width:0;align-items:start}
        .sdd-body.horizontal,.sdd-body.auto{grid-template-columns:minmax(0,1.65fr) minmax(0,1fr)}
        .sdd-body.vertical{grid-template-columns:minmax(0,1fr)}
        .sdd-panel{background:var(--secondary-background-color,#ffffff07);border:1px solid var(--sd-line);border-radius:13px;padding:11px 12px;min-width:0}
        .sdd-section{font-size:10px;letter-spacing:.1em;font-weight:800;color:var(--sd-muted);text-transform:uppercase;margin-bottom:8px}
        .sdd-days{display:grid;gap:7px;min-width:0}
        .sdd-days.horizontal,.sdd-days.auto{grid-auto-flow:column;grid-auto-columns:minmax(112px,1fr);overflow-x:auto;padding-bottom:3px;scrollbar-width:thin}
        .sdd-days.vertical{grid-template-columns:1fr}
        .sdd-day{background:var(--card-background-color,#1d2d43);border:1px solid var(--sd-line);border-left:3px solid var(--shift,#70869b);border-radius:9px;padding:9px;min-width:0;position:relative;display:flex;flex-direction:column;gap:7px;min-height:86px}
        .sdd-day.sdd-today{border-color:var(--sd-accent);border-left-color:var(--shift,#55e0d6)}
        .sdd-date{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;color:var(--sd-muted);font-size:10px;text-transform:uppercase;font-weight:700;white-space:nowrap}
        .sdd-date b{color:var(--primary-text-color,#fff);font-size:12px}
        .sdd-day-main{min-width:0}.sdd-shift-name{font-size:12px;font-weight:800;line-height:1.3;overflow-wrap:anywhere}
        .sdd-time{font-size:11px;color:var(--sd-muted);margin-top:5px;font-variant-numeric:tabular-nums;white-space:nowrap}
        .sdd-repeat{position:absolute;top:7px;right:7px;color:var(--sd-muted);font-size:12px}
        .sdd-days.vertical .sdd-day{display:flex;flex-direction:row;align-items:center;min-height:53px;gap:14px;padding:9px 12px}
        .sdd-days.vertical .sdd-date{width:102px;flex:none}
        .sdd-days.vertical .sdd-day-main{flex:1;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
        .sdd-days.vertical .sdd-time{margin-top:0}
        /* Two compact side-by-side account categories on wide dashboards. */
        .sdd-side{min-width:0}.sdd-status-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:0;align-items:start}
        .sdd-status-grid.both{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}
        .sdd-status-account{min-width:0}
        .sdd-status-grid.both .sdd-status-account{border-right:1px solid var(--sd-line);padding-right:12px}
        .sdd-allowance-group{min-width:0}
        .sdd-allowance-group.with-account{border:0;margin:0;padding:0}
        .sdd-work{display:flex;gap:10px;align-items:baseline;justify-content:space-between;flex-wrap:wrap;font-size:12px}
        .sdd-work strong{font-size:23px;color:var(--sd-accent);font-variant-numeric:tabular-nums;white-space:nowrap}
        .sdd-work small{font-size:11px;color:var(--sd-muted)}
        .sdd-forecast{display:flex;justify-content:space-between;align-items:baseline;gap:8px;border-top:1px solid var(--sd-line);padding-top:7px;margin-top:7px;font-size:11px}
        .sdd-forecast strong{font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
        .sdd-quota{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:3px 0;font-size:11px}
        .sdd-quota span{min-width:0;overflow-wrap:anywhere}.sdd-quota strong{font-size:13px;white-space:nowrap}
        .sdd-quota small{font-weight:450;font-size:10px;color:var(--sd-muted)}
        .sdd-empty{font-size:12px;color:var(--sd-muted)}.sdd-error{font-size:12px;color:var(--error-color,#f49b9b);padding-top:8px}
        /* Preserve readability in narrow HA dashboard columns. */
        @container sddcard (max-width:1100px){
          .sdd-body.auto,.sdd-body.horizontal{grid-template-columns:minmax(0,1fr)}
          .sdd-date-head{display:none}
        }
        @container sddcard (max-width:720px){
          .sdd-head{align-items:flex-start;flex-wrap:wrap;gap:8px}
          .sdd-head-shift{flex:1 1 100%;padding:0;border:0}
          .sdd-days.auto{grid-auto-flow:row;grid-auto-columns:auto;grid-template-columns:1fr;overflow:visible}
          .sdd-days.auto .sdd-day{flex-direction:row;align-items:center;gap:12px;min-height:55px}
          .sdd-days.auto .sdd-date{min-width:94px}
          .sdd-days.auto .sdd-day-main{display:flex;justify-content:space-between;flex:1;align-items:center;flex-wrap:wrap;gap:8px}
          .sdd-days.auto .sdd-time{margin-top:0}
        }
        @container sddcard (max-width:430px){
          .sdd{padding:12px}.sdd-feature-title{font-size:16px}.sdd-days.vertical .sdd-date{width:87px}
          .sdd-status-grid.both{grid-template-columns:minmax(0,1fr);gap:10px}
          .sdd-status-grid.both .sdd-status-account{border-right:0;padding-right:0;border-bottom:1px solid var(--sd-line);padding-bottom:9px}
        }
      </style><article class="sdd" role="region" aria-label="${de?'ShiftDeck Dienstplan Anzeige':'ShiftDeck shift schedule display'}">
        <header class="sdd-head"><div class="sdd-brand"><div class="sdd-logo">SHIFT<em>DECK</em></div><div class="sdd-kicker">${de?'DIENSTPLAN · ANZEIGE':'SHIFT PLAN · VIEW ONLY'}</div></div>
          <div class="sdd-head-shift" style="--sdd-feature:${E(selectedShift?.entry?.color||'#55e0d6')}"><div class="sdd-feature-bar"></div><div class="sdd-feature-content"><span class="sdd-feature-label">${E(statusLabel)}</span><strong class="sdd-feature-title">${E(shiftText)}</strong>${shiftMeta?`<span class="sdd-feature-meta">${E(shiftMeta)}</span>`:''}</div></div>
          <div class="sdd-date-head">${E(this._pretty(today,{month:'long',year:'numeric'}))}</div></header>
        <div class="sdd-body ${layout}"><section class="sdd-panel"><div class="sdd-section">${de?'DIE NÄCHSTEN '+days+' TAGE':'NEXT '+days+' DAYS'}</div><div class="sdd-days ${layout}">${dayCards}</div></section>
        <div class="sdd-side">${statusPanel}</div></div>
        ${this._error?`<div class="sdd-error">${E(this._error)}</div>`:''}</article>`;
    }
  }

  // Dedicated display-card editor: changing layout must immediately change the
  // displayed card. No rebuild on ordinary Home Assistant hass state updates.
  class ShiftDeckDisplayCardEditor extends ShiftDeckCompactCardEditor {
    constructor(){
      super();
      this._config={type:'custom:shiftdeck-display-card',profile:'default',
        layout:'auto',days:5,show_times:true,show_allowances:true,show_forecast:true};
    }
    setConfig(config){
      const next={...this._config,...config};
      const changed=Object.keys(next).some(k=>{
        const previous=this._config[k],current=next[k];
        return Array.isArray(current)&&Array.isArray(previous)?current.join('|')!==previous.join('|'):current!==previous;
      });
      if(changed||!this._editorRendered)super.setConfig(next);
    }
    _emit(patch){
      const next={...this._config,...patch};
      this._config=next;
      this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}));
    }
    _render(){
      if(!this.shadowRoot)return;
      const de=this._de(),c=this._config;
      const selected=Array.isArray(c.quota_ids)?new Set(c.quota_ids.map(String)):null;
      const loading=this._loadedProfile!==(c.profile||'default')&&!this._error;
      const quotas=this._accounts.map(a=>`<label class="sdded-option"><input type="checkbox" data-quota-id="${E(a.id)}" ${(!selected||selected.has(a.id))?'checked':''}><span>${E(a.name)}</span></label>`).join('');
      this.shadowRoot.innerHTML=`<style>
        :host{display:block;padding:10px;color:var(--primary-text-color,#eef4fc);font:inherit}
        *{box-sizing:border-box}.sdded-row{display:flex;flex-direction:column;gap:7px;margin:0 0 15px}.sdded-row>label,.sdded-heading{font-weight:750;font-size:13px}
        .sdded-hint{font-size:12px;color:var(--secondary-text-color,#a8b2c1);line-height:1.5;margin:6px 0 14px}
        input[type=text],select{width:100%;font:inherit;background:var(--card-background-color,#172538);color:var(--primary-text-color,#f5f7fc);border:1px solid var(--divider-color,#ffffff36);border-radius:9px;padding:10px}
        .sdded-option{display:flex;align-items:center;gap:10px;padding:9px 11px;margin:6px 0;border-radius:9px;border:1px solid var(--divider-color,#ffffff24);font-size:13px;cursor:pointer}
        input[type=checkbox]{width:17px;height:17px;accent-color:var(--primary-color,#55e0d6)}.sdded-options{margin-top:8px}
        .sdded-divider{border:0;border-top:1px solid var(--divider-color,#ffffff26);margin:18px 0}.sdded-error{font-size:12px;color:var(--error-color,#f49b9b)}
      </style>
      <div class="sdded-row"><label for="sdded-profile">${de?'ShiftDeck-Profil':'ShiftDeck profile'}</label><input type="text" id="sdded-profile" value="${E(c.profile||'default')}" maxlength="40"></div>
      <div class="sdded-row"><label for="sdded-layout">${de?'Ausrichtung der Karte':'Card layout'}</label>
        <select id="sdded-layout"><option value="auto" ${c.layout==='auto'?'selected':''}>${de?'Automatisch (je nach Breite)':'Automatic (responsive)'}</option><option value="horizontal" ${c.layout==='horizontal'?'selected':''}>${de?'Horizontal':'Horizontal'}</option><option value="vertical" ${c.layout==='vertical'?'selected':''}>${de?'Vertikal':'Vertical'}</option></select>
      </div>
      <div class="sdded-row"><label for="sdded-days">${de?'Anzahl der Tage':'Days to show'}</label>
        <select id="sdded-days">${[3,5,7].map(n=>`<option value="${n}" ${Number(c.days)===n?'selected':''}>${n} ${de?'Tage':'days'}</option>`).join('')}</select>
      </div>
      <div class="sdded-heading">${de?'Inhalte anzeigen':'Show sections'}</div>
      <label class="sdded-option"><input type="checkbox" id="sdded-times" ${c.show_times!==false?'checked':''}>${de?'Schichtzeiten':'Shift hours'}</label>
      <label class="sdded-option"><input type="checkbox" id="sdded-forecast" ${c.show_forecast!==false?'checked':''}>${de?'Jahresendprognose':'Year-end forecast'}</label>
      <label class="sdded-option"><input type="checkbox" id="sdded-allowances" ${c.show_allowances!==false?'checked':''}>${de?'Restkontingente':'Remaining allowances'}</label>
      <hr class="sdded-divider"><div class="sdded-heading">${de?'Welche Restkontingente?':'Which allowances?'}</div>
      ${loading?`<p class="sdded-hint">${de?'Kontingente werden geladen …':'Loading allowances …'}</p>`:this._error?`<p class="sdded-error">${E(this._error)}</p>`:quotas||`<p class="sdded-hint">${de?'Noch keine Jahresansprüche angelegt.':'No annual allowances configured.'}</p>`}
      <p class="sdded-hint">${de?'Die Anzeige ist schreibgeschützt. Deine große ShiftDeck-Verwaltung und die bisherige Kompaktkarte bleiben unverändert.':'Read-only display. The full ShiftDeck editor and compact card remain unchanged.'}</p>`;
      this._editorRendered=true;
      const on=(id,key,transform=v=>v)=>{this.shadowRoot.querySelector('#'+id)?.addEventListener('change',e=>this._emit({[key]:transform(e.target.type==='checkbox'?e.target.checked:e.target.value)}));};
      on('sdded-layout','layout');on('sdded-days','days',Number);on('sdded-times','show_times');on('sdded-forecast','show_forecast');on('sdded-allowances','show_allowances');
      on('sdded-profile','profile',v=>String(v||'default').trim()||'default');
      for(const input of this.shadowRoot.querySelectorAll('[data-quota-id]'))input.addEventListener('change',()=>{
        const ids=Array.from(this.shadowRoot.querySelectorAll('[data-quota-id]')).filter(x=>x.checked).map(x=>x.getAttribute('data-quota-id'));
        this._emit({quota_ids:ids});
      });
    }
  }



  if(!customElements.get('shiftdeck-card'))customElements.define('shiftdeck-card',ShiftDeckCard);
  if(!customElements.get('shiftdeck-compact-card'))customElements.define('shiftdeck-compact-card',ShiftDeckCompactCard);
  if(!customElements.get('shiftdeck-card-editor'))customElements.define('shiftdeck-card-editor',ShiftDeckCardEditor);
  if(!customElements.get('shiftdeck-compact-card-editor'))customElements.define('shiftdeck-compact-card-editor',ShiftDeckCompactCardEditor);
  if(!customElements.get('shiftdeck-display-card'))customElements.define('shiftdeck-display-card',ShiftDeckDisplayCard);
  if(!customElements.get('shiftdeck-display-card-editor'))customElements.define('shiftdeck-display-card-editor',ShiftDeckDisplayCardEditor);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(c=>c.type==='shiftdeck-card'))window.customCards.push({type:'shiftdeck-card',name:'ShiftDeck',description:'Schicht-Cockpit mit Kalender, Zeitprofilen und Jahresmatrix',preview:true});
  if(!window.customCards.some(c=>c.type==='shiftdeck-compact-card'))window.customCards.push({type:'shiftdeck-compact-card',name:'ShiftDeck Kompakt',description:'Nächste drei Tage, Jahreskontingente und Arbeitszeitkonto',preview:true});
  if(!window.customCards.some(c=>c.type==='shiftdeck-display-card'))window.customCards.push({type:'shiftdeck-display-card',name:'ShiftDeck Anzeige',description:'Schreibgeschützte Dashboard-Karte mit horizontalem, vertikalem oder automatischem Layout',preview:true});
  console.info(`%c SHIFTDECK %c ${VERSION} `,'background:#5ae6e0;color:#071824;font-weight:800','background:#182a3b;color:#fff');
})();
