import React, { Component, useEffect,useMemo } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment, { relativeTimeThreshold } from "moment";
import withDragAndDrop from "react-big-calendar/lib/addons/dragAndDrop";

import "./App.css";
import "react-big-calendar/lib/addons/dragAndDrop/styles.css";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);
const DnDCalendar = withDragAndDrop(Calendar);

class App extends Component {

  maxTime = () => {
    const date = new Date();
    date.setHours(21, 0, 0); // Set to 8:00 PM (20:00)
    return new Date(date);
  };


  minTime = () => {
    const date = new Date();
    date.setHours(16, 0, 0); // Set to 4:00 PM (16:00)
    return new Date(date);
  };


  state = {
    events: [
      {
        //start: moment().toDate(),
       // end: moment().add(1, "days").toDate(),
        title: "Some title",
       
      },
    ],
  };

  onEventResize = (data) => {
    const { start, end } = data;

    this.setState((state) => {
      //state.events[0].start = start;
      //state.events[0].end = end;
      return { events: [...state.events] };
    });
  };

  onEventDrop = (data) => {
    console.log(data);
  };

  onKeyPressEvent = (data) => {
    console.log("Key pressed on event:", data);
  };

 
  onNavigate = (date, view) => {
    console.log("Navigated to:", date, "View:", view);
  };

 onSelecting= (slotInfo) => {
    console.log("Selecting slot:", slotInfo);
}

onSelectSlot = (data) => {
  const now = new Date();
  const start = data.start;
  const end = data.end;
  const minTime = this.minTime(); // assuming this returns a Date

  // 1. Check if the selected slot is in the past or before minTime
 
  if ( new Date(start) <= new Date(now)) {
    console.log("MinTime:", minTime);
    console.log("Selected start:", start);
    alert("Cannot add events in the past!");
    return;
  }


  // 2. Check if the selected slot is before 4:00 PM
  const startHour = start.getHours();
  if (startHour < 16) { // 16 = 4 PM
    alert("Cannot add events before 4:00 PM!");
    return;
  }

  if (startHour >= 21){
    alert("Cannot add events after 9:00 PM!");
    return;
  }
 
  // 3. If all checks pass, add the event
  this.setState({
    events: [
      ...this.state.events,
      {
        title: "Volunteering",
        start,
        end,
      },
    ],
  });
};


  customSlotPropGetter = () => {
  return {
    style: {
      minHeight: '6vh', // Use a relative unit or specific pixel value
    },
  };
}

eventPropGetter = (event, start, end, isSelected) => {
  const backgroundColor = event.title === "Volunteering" ? '#212529' : '#3174ad';
  
  return {
    className: "no-time-event", 
    style: {
      backgroundColor,
      borderRadius: '5px',
      opacity: 0.8,
      color: 'white',
      border: '0px',
      display: 'block',
      padding: '5px',
       
    }
  };
}

customEvent = ({event}) => {
return (
    <div>
      {event.title}
    </div>
  ); 
}

handleSelectEvent = (event) => {
  this.setState((state) => {
    return { events: [...state.events] };
  });
};

  render() {
    return (
      <div className="App">
        <DnDCalendar
          defaultDate={moment().toDate()}
          step={20}
          timeslots={3}
          min={this.minTime()}
          max={this.maxTime()}
          defaultView="week"
          dayLayoutAlgorithm={"no-overlap"}
          events={this.state.events}
          localizer={localizer} // or momentLocalizer(moment) for momentdjLocalizer}
          onEventDrop={this.onEventDrop}
          onEventResize={this.onEventResize}
          resizable
          selectable          
          style={{ height: "90vh" }}
          onKeyPressEvent={this.onKeyPressEvent}
          onSelectSlot={this.onSelectSlot}
          onSelectEvent={this.handleSelectEvent}
          onNavigate={this.onNavigate}
          onSelecting={this.onSelecting}
          slotPropGetter={this.customSlotPropGetter}
          eventPropGetter={this.eventPropGetter}
          components={{
            event: this.customEvent
          }} 
          formats={
            {
              eventTimeRangeFormat: () =>null
            }
          }
           
        />
      </div>
    );
  }
}

export default App;
