import mongoose from 'mongoose';

const SkillSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        unique: true,
    },
});


const Skill = mongoose.model('Skill', SkillSchema);

export default Skill;