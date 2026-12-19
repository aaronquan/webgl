import * as WebGL from "./../globals";

type Int32 = number;
type Float = number;
type VoidFunction = () => void;

import Point = WebGL.Geometry.Base.Point2D;

/*
export interface Point{
  x: Int32;
  y: Int32;
  equals:(p:Point) => boolean;
}*/

const SliderStateEnum = {
  Default: 0,
  Hovered: 1,
  Selected: 2
} as const;

type SliderState = (typeof SliderStateEnum)[keyof typeof SliderStateEnum];


//slider should be a rectangle
class Slider{
  knob_radius: Float;
  slider_height: Int32;
  slider_width: Int32;
  x: Int32; // left of knob radius with slider fully left
  y: Int32; // top of knob radius with slider fully left
  value: Float; // between 0 and 1
  onChange: (val: Float) => void;
  state: SliderState;
  base_colour: WebGL.Colour.ColourRGB;
  hover_colour: WebGL.Colour.ColourRGB;
  drag_colour: WebGL.Colour.ColourRGB;

  constructor(x: Int32, y: Int32, width: Int32, height: Int32, knob_radius: Float=height+2){
    this.x = x;
    this.y = y;
    this.slider_width = width;
    this.slider_height = height;
    this.knob_radius = knob_radius;
    this.value = 0;
    this.onChange = () => {};
    this.state = SliderStateEnum.Default;
    this.base_colour = WebGL.Colour.ColourUtils.red();
    this.hover_colour = WebGL.Colour.ColourUtils.blue();
    this.drag_colour = WebGL.Colour.ColourUtils.green();
  }
  setTheme(theme: WebGL.Interface.Theme.InterfaceTheme){
    this.base_colour = theme.primary;
    this.hover_colour = theme.secondary;
    this.drag_colour = theme.tertiary;
  }
}


//square knob left-right
export class HorizontalSlider extends Slider{

  select_offset: Float;

  constructor(x: Int32, y: Int32, width: Int32, height: Int32, knob_radius: Float=height+2){
    super(x, y, width, height, knob_radius);

    this.onChange = (v) => {};
    this.select_offset = 0;
  }
  onMouseDown(point: Point){
    if(this.state == SliderStateEnum.Hovered){
      this.state = SliderStateEnum.Selected;
      const center_knob = this.knobCenterX();
      this.select_offset = point.x - center_knob;
    }
  }
  pointInsideKnob(point: Point): boolean{
    //rectangle knob
    const knob_left = this.knobLeft();
    return knob_left <= point.x && point.x <= knob_left+this.knob_radius 
    && this.y <= point.y && point.y <= this.y+this.knob_radius;
  }
  onMouseUp(point: Point){
    const mouse_in_knob = this.pointInsideKnob(point);
    if(mouse_in_knob){
      this.state = SliderStateEnum.Hovered;
    }else{
      this.state = SliderStateEnum.Default;
    }
  }
  sliderBarLeft(): Float{
    return this.x + (this.knob_radius*0.5); 
  }
  sliderBarTop(){
    return this.y + (this.knob_radius*0.5) - (this.slider_height*0.5);
  }
  knobLeft(): Float{
    return this.x + (this.value*this.slider_width);
  }
  knobCenterX(): Float{
    return this.knobLeft() + (this.knob_radius*0.5);
  }
  onMouseMove(point: Point){
    //for rectangle knob
    const mouse_in_knob = this.pointInsideKnob(point);
    if(mouse_in_knob){
      if(this.state != SliderStateEnum.Selected){
        this.state = SliderStateEnum.Hovered;
      }
    }else{
      if(this.state != SliderStateEnum.Selected){
        this.state = SliderStateEnum.Default;
      }
    }

    if(this.state === SliderStateEnum.Selected){
      const slider_x = point.x - this.sliderBarLeft() - this.select_offset;
      if(slider_x < 0){
        this.value = 0;
      }else if(slider_x > this.slider_width){
        this.value = 1;
      }else{
        this.value = slider_x/this.slider_width;
      }
      this.onChange(this.value);
    }
  }
  draw(perspective: WebGL.Matrix.TransformationMatrix3x3, colour_shader: WebGL.Shader.MVPColourProgram){
    colour_shader.use();
    colour_shader.setColour(1, 1, 1);
    const slider_model = WebGL.WebGL.rectangleModel(this.sliderBarLeft(), this.sliderBarTop(), this.slider_width, this.slider_height);
    colour_shader.setMvp(perspective.multiplyCopy(slider_model));
    WebGL.Shapes.Quad.draw();

    //set knob colour to blue
    if(this.state === SliderStateEnum.Default){
      colour_shader.setColour(0, 0, 1);
    }else if(this.state === SliderStateEnum.Hovered){
      colour_shader.setColour(0, 1, 0);
    }else{
      colour_shader.setColour(1, 0, 0);
    }
    const knob_model = WebGL.WebGL.rectangleModel(this.knobLeft(), this.y, this.knob_radius, this.knob_radius);
    colour_shader.setMvp(perspective.multiplyCopy(knob_model));
    WebGL.Shapes.Quad.draw();
  }

}


//square knob up-down
export class VerticalSlider extends Slider{
  select_offset: Float;

  constructor(x: Int32, y: Int32, width: Int32, height: Int32, knob_radius: Float=height+2){
    super(x, y, width, height, knob_radius);

    this.onChange = (v) => {};
    this.select_offset = 0;
  }
  knobTop(): Float{
    return this.y + (this.value*this.slider_height);
  }

  pointInsideKnob(point: Point): boolean{
    //rectangle knob
    const knob_top = this.knobTop();
    return this.x <= point.x && point.x <= this.x+this.knob_radius
    && knob_top <= point.y && point.y <= knob_top+this.knob_radius;
  }

  sliderBarLeft(): Float{
    return this.x + (this.knob_radius*0.5) - (this.slider_width*0.5); 
  }
  sliderBarTop(){
    return this.y + (this.knob_radius*0.5);
  }

  knobCenterY(): Float{
    return this.knobTop() + (this.knob_radius*0.5);
  }
  onMouseMove(point: Point){
    const mouse_in_knob = this.pointInsideKnob(point);
    if(mouse_in_knob){
      if(this.state != SliderStateEnum.Selected){
        this.state = SliderStateEnum.Hovered;
      }
    }else{
      if(this.state != SliderStateEnum.Selected){
        this.state = SliderStateEnum.Default;
      }
    }

    if(this.state === SliderStateEnum.Selected){
      const slider_y = point.y - this.sliderBarTop() - this.select_offset;
      if(slider_y < 0){
        this.value = 0;
      }else if(slider_y > this.slider_height){
        this.value = 1;
      }else{
        this.value = slider_y/this.slider_height;
      }
      this.onChange(this.value);
    }
  }
  onMouseDown(point: Point){
    if(this.state == SliderStateEnum.Hovered){
      this.state = SliderStateEnum.Selected;
      const center_knob = this.knobCenterY();
      this.select_offset = point.y - center_knob;
    }
  }
  onMouseUp(point: Point){
    this.state = SliderStateEnum.Default;
  }

  draw(vp: WebGL.Matrix.TransformationMatrix3x3, colour_shader: WebGL.Shader.MVPColourProgram){
    colour_shader.use();
    colour_shader.setColour(1, 1, 1);
    const slider_model = WebGL.WebGL.rectangleModel(this.sliderBarLeft(), this.sliderBarTop(), this.slider_width, this.slider_height);
    colour_shader.setMvp(vp.multiplyCopy(slider_model));
    WebGL.Shapes.Quad.draw();

    //set knob colour to blue
    if(this.state === SliderStateEnum.Default){
      colour_shader.setColour(0, 0, 1);
    }else if(this.state === SliderStateEnum.Hovered){
      colour_shader.setColour(0, 1, 0);
    }else{
      colour_shader.setColour(1, 0, 0);
    }
    const knob_model = WebGL.WebGL.rectangleModel(this.x, this.knobTop(), this.knob_radius, this.knob_radius);
    colour_shader.setMvp(vp.multiplyCopy(knob_model));
    WebGL.Shapes.Quad.draw();
  }
}