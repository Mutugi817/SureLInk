import mongoose from "mongoose";
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
      name: {
            type: String,
            required: [true, "Name is required"],
      },
      email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
      },

      password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters long'],
      },
      role: {
            type: String,
            enum: ['customer', 'admin'],
            default: 'customer',
      },
      phone: {
            type: String,
            required: [true, "Phone number is required (safaricom)."],
            unique: true
      },
      macAddress: {
            type: String
      },
      devices:[{
            mac: {type: String, required: [true, "Mac address is required"]}, // Unique hardware ID
            deviceType: {type: String, enum: ['phone', 'laptop'], required: [true, 'Device type is required']} // mobile or desktop
                  }],
      packageExpiry: {
            type: Date,
            default: Date.now
      },
      currentSpeed: {
            type: String,
            default: '2M/2M'
      }, // Bandwidth limit
      refreshToken: {
            type: String,
            default: ''
      }
}, { timestamps: true})

userSchema.pre('save', async function(next) {
      if(!this.isModified('password')){
            return next();
      }

      try {
            const salt = await bcrypt.genSalt(10);
            this.password = await bcrypt.hash(this.password, salt);
            console.log("password hashed successfully");
            next();
      } catch (error) {
            next(error);
            console.log("Error hashing password.");
      }
});

userSchema.methods.comparePassword = async function (password) {
      return bcrypt.compare(password, this.password);
}

const User = mongoose.model('User', userSchema);

export default User;